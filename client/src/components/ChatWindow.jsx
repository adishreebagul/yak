import React, { useEffect, useRef } from "react";
import MessageInput from "./MessageInput";
import { useChatStore } from "../store/chatstore";
import { useAuthStore } from "../store/authstore";
import { formatTimeAgo } from "../utils/formatTimeAgo";
import TypingBubble from "./TypingBubble";
import profile from "../assets/profile.png"
import { Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useGroupStore } from "../store/groupstore";


const ChatWindow = () => {
  const { selectedUser, getMessages, messages, userStatus, getUserStatus } = useChatStore();

  const authUser = useAuthStore((state) => state.authUser);
  const socket = useAuthStore((state) => state.socket)
  const bottomRef = useRef(null);
  const clearSelectedUser = useChatStore((state) => state.clearSelectedUser);
  const clearSelectedGroup = useGroupStore((state) => state.clearSelectedGroup);

  const typingUsers = useChatStore((state) => state.typingUsers);
  const markMessageAsDeleted = useChatStore((state) => state.markMessageAsDeleted);
  const isTyping = selectedUser && typingUsers.includes(selectedUser.id);


  useEffect(() => {
    if (selectedUser && authUser) {
      getMessages(selectedUser.id);
    }
  }, [selectedUser, authUser]);

  useEffect(() => {
    if (selectedUser) {
      getUserStatus(selectedUser.id);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    socket.on("message_deleted", ({ messageId }) => {
      markMessageAsDeleted(messageId);
    });


  }, [socket]);

  if (!authUser || !selectedUser) {
    return (
      <div className="flex items-center justify-center h-full w-full bg-black text-gray-400 text-lg">
        {!selectedUser ? "Select a chat to start messaging" : "Loading..."}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-black text-white">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-800 bg-[#111]">
        <button
          onClick={() => {
            clearSelectedUser();
            clearSelectedGroup(null);
          }}
          className="md:hidden mr-2 text-white"
        >
          ←
        </button>
        <img
          src={selectedUser.profilePic || profile}
          alt={selectedUser.full_name}
          className="w-10 h-10 rounded-full"
        />
        <div>
          <h2 className="text-lg font-semibold">{selectedUser.full_name}</h2>
          {userStatus[selectedUser.id]?.isOnline ? (
            <p className="text-sm text-green-500">Online</p>
          ) : (
            <p className="text-sm text-gray-400">
              Last seen {formatTimeAgo(userStatus[selectedUser.id]?.lastSeen)}
            </p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 pb-7 space-y-3">

        {messages.map((msg) => {
          const senderId = msg.sender_id || msg.senderId;
          const isSender = senderId === authUser.id;
          const isMedia =
            msg.content.startsWith("http") &&
            /\.(jpeg|jpg|png|gif|webp|mp4|mov|webm)$/i.test(msg.content);



          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
              className={`flex items-center gap-2 ${isSender ? "justify-end" : "justify-start"}`}
            >

              {msg.deleted === 0 && isSender && (
                <button
                  onClick={() =>
                    socket.emit("delete_message", { messageId: msg.id })
                  }
                  className="text-gray-400 hover:text-red-500 ml-2"
                  title="Delete message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <div
                className={`max-w-xs px-4 py-2 rounded-2xl text-sm break-words ${isSender
                  ? "bg-[#2C2C28] text-[#EDECEB] rounded-br-none"
                  : "bg-[#3C3C3A] text-[#EDECEB] rounded-bl-none"
                  }`}
              >
                {msg.deleted === 1 ? (
                  <span className="italic text-gray-400">This message was deleted</span>
                ) : isMedia ? (
                  msg.content.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? (
                    <img
                      src={msg.content}
                      alt="media"
                      className="w-full max-w-xs md:max-w-sm lg:max-w-md rounded-2xl object-cover"

                    />
                  ) : (
                    <video
                      src={msg.content}
                      controls
                      className="w-full max-w-xs md:max-w-sm lg:max-w-md rounded-2xl object-cover"
                    />
                  )
                ) : msg.content.startsWith("http") &&
                  msg.content.match(/\.pdf$/i) ? (
                  <a
                    href={msg.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-blue-400"
                  >
                    📄 {msg.fileName || "View PDF"}
                  </a>

                ) : msg.content.startsWith("http") ? (
                  <a
                    href={msg.content}
                    target="_blank"
                    className="underline text-blue-400"
                    rel="noopener noreferrer"
                  >
                    📄 View File
                  </a>
                ) : (
                  msg.content
                )}
              </div>
            </motion.div>
          );

        })}

        {isTyping && <TypingBubble isSender={false} />}

        <div ref={bottomRef} />
      </div>

      <MessageInput />
    </div>
  );

};

export default ChatWindow;
