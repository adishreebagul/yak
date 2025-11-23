import { Server } from "socket.io";
import http from 'http';
import express from 'express';
import pool from "./config/db.js"; // ✅ your DB connection
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST"],
    },
});

const connectedUsers = {}; // userId → socket.id

export function getReceiverSocketId(userId) {
    return connectedUsers[userId];
}

function detectMediaType(url) {
    if (url.match(/\.(jpg|jpeg|png|gif)$/i)) return 'image';
    if (url.match(/\.(mp4|mov|avi)$/i)) return 'video';
    if (url.startsWith("http")) return 'file';
    return 'text';
}


io.on("connection", (socket) => {
    const userId = parseInt(socket.handshake.query.userId);

    console.log("🟢 User connected:", userId, socket.id);

    if (userId) {
        connectedUsers[userId] = socket.id;
        io.emit("getOnlineUsers", Object.keys(connectedUsers));
    }

    // ✅ Real-time send message event
    socket.on("sendMessage", async ({ receiverId, content }) => {
        try {
            const senderId = userId;
            if (!senderId || !receiverId || !content) return;

            const type = detectMediaType(content);

            const [result] = await pool.query(
                "INSERT INTO messages (sender_id, receiver_id, content, type) VALUES (?, ?, ?, ?)",
                [senderId, receiverId, content, type]
            );

            const newMessage = {
                id: result.insertId,
                senderId,
                receiverId,
                content,
                type,
                timestamp: new Date(),
                deleted: 0
            };


            // 👇 Emit to receiver only if online
            const receiverSocketId = getReceiverSocketId(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit("newMessage", newMessage);
            }

            // 👇 Emit to sender to update their own chat
            socket.emit("newMessage", newMessage);
        } catch (error) {
            console.error("❌ Error saving message:", error.message);
        }
    });

    socket.on("sendGroupMessage", async ({ groupId, content }) => {
        try {
            const senderId = userId;
            if (!groupId || !content) return;

            const type = detectMediaType(content);

            const [result] = await pool.query(
                "INSERT INTO group_messages (group_id, sender_id, content, type) VALUES (?, ?, ?, ?)",
                [groupId, senderId, content, type]
            );

            const newMessage = {
                id: result.insertId,
                groupId,
                senderId,
                content,
                type,
                timestamp: new Date(),
                deleted: 0
            };

            // Get group members
            const [members] = await pool.query(
                "SELECT user_id FROM group_members WHERE group_id = ?",
                [groupId]
            );

            members.forEach((member) => {
                const socketId = getReceiverSocketId(member.user_id);
                if (socketId) {
                    io.to(socketId).emit("newGroupMessage", newMessage);
                }
            });

        } catch (err) {
            console.error("❌ Group message error:", err.message);
        }
    });


    socket.on("typing", ({ receiverId }) => {
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("userTyping", { senderId: userId });
        }
    });

    socket.on("stopTyping", ({ receiverId }) => {
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("userStoppedTyping", { senderId: userId });
        }
    });

    socket.on("seenMessages", async ({ senderId }) => {
        try {
            // Update DB
            await pool.query(
                "UPDATE messages SET is_seen = true WHERE sender_id = ? AND receiver_id = ?",
                [senderId, userId]
            );

            // Notify sender
            const senderSocketId = getReceiverSocketId(senderId);
            if (senderSocketId) {
                io.to(senderSocketId).emit("messagesSeen", { seenBy: userId });
            }
        } catch (err) {
            console.error("❌ Error updating seen status:", err.message);
        }
    });

    socket.on("addToGroup", async ({ groupId, userId }) => {
        try {
            await pool.query(
                "INSERT INTO group_members (group_id, user_id) VALUES (?, ?)",
                [groupId, userId]
            );

            io.emit("groupUpdated", { groupId });
        } catch (err) {
            console.error("Add to group error:", err.message);
        }
    });

    socket.on("removeFromGroup", async ({ groupId, userId }) => {
        try {
            await pool.query(
                "DELETE FROM group_members WHERE group_id = ? AND user_id = ?",
                [groupId, userId]
            );

            io.emit("groupUpdated", { groupId });
        } catch (err) {
            console.error("Remove from group error:", err.message);
        }
    });

    socket.on("delete_message", async ({ messageId }) => {
        console.log("🟡 Received delete_message for ID:", messageId);
        try {
            const [[message]] = await pool.query(
                "SELECT * FROM messages WHERE id = ?",
                [messageId]
            );

            if (!message || message.sender_id !== userId) return;

            await pool.query("UPDATE messages SET deleted = 1 WHERE id = ?", [messageId]);

            // Emit to actual socket IDs
            const senderSocket = connectedUsers[message.sender_id];
            const receiverSocket = connectedUsers[message.receiver_id];

            if (senderSocket) {
                io.to(senderSocket).emit("message_deleted", { messageId });
            }
            if (receiverSocket) {
                io.to(receiverSocket).emit("message_deleted", { messageId });
            }
        } catch (err) {
            console.error("Error deleting private message:", err);
        }
    });



    socket.on("delete_group_message", async ({ messageId }) => {
        try {
            const [[message]] = await pool.query(
                "SELECT * FROM group_messages WHERE id = ?",
                [messageId]
            );

            if (!message || message.sender_id !== userId) return;

            await pool.query(
                "UPDATE group_messages SET deleted = 1 WHERE id = ?",
                [messageId]
            );

            // Emit to all group members using their actual socket IDs
            const [members] = await pool.query(
                "SELECT user_id FROM group_members WHERE group_id = ?",
                [message.group_id]
            );

            members.forEach((member) => {
                const memberSocket = connectedUsers[member.user_id];
                if (memberSocket) {
                    io.to(memberSocket).emit("group_message_deleted", { messageId });
                }
            });

        } catch (err) {
            console.error("Error deleting group message:", err);
        }
    });

    socket.on("add_contact", async ({ contactName }) => {
        try {
            if (!contactName || !userId) return;

            const [[me]] = await pool.query("SELECT * FROM users WHERE id = ?", [userId])

            // 1. Find contact by username
            const [[contact]] = await pool.query(
                "SELECT * FROM users WHERE full_name = ?",
                [contactName]
            );

            if (!contact) {
                socket.emit("error_message", { message: "User not found" });
                return;
            }

            if (contact.id === userId) {
                socket.emit("error_message", { message: "You can't add yourself" });
                return;
            }

            // 2. Insert into contacts table (ignore if exists)
            await pool.query(
                "INSERT IGNORE INTO contacts (owner_id, contact_id) VALUES (?, ?)",
                [userId, contact.id]
            );



            // 3. Emit new contact to current user
            socket.emit("contact_added", {
                id: contact.id,
                contact_id: contact.id,
                full_name: contact.full_name,
                profilePic: contact.profilePic,
                last_seen: contact.last_seen,
                status: contact.status,
            });

            // 4. Optional: Notify the added user
            const contactSocketId = connectedUsers[contact.id];
            if (contactSocketId) {
                console.log("🔥 Emitting contact_added to", contactSocketId, contact.full_name);
                io.to(contactSocketId).emit("added_by", {
                    id: userId,
                    message: "You’ve been added as a contact.",
                    full_name: me.full_name,
                    profilePic: me.profilePic,
                    last_seen: me.last_seen,
                    status: me.status,

                });
            }

        } catch (err) {
            console.error("add_contact error:", err.message);
            socket.emit("error_message", { message: "Add contact failed" });
        }
    });



    socket.on("disconnect", async () => {
        console.log("🔴 User disconnected", socket.id);
        delete connectedUsers[userId];

        await pool.query("UPDATE users SET last_seen = NOW() WHERE id = ?", [userId]);
        // Notify all clients about new online users
        io.emit("getOnlineUsers", Object.keys(connectedUsers));
    });

});

export { io, app, server, connectedUsers };
