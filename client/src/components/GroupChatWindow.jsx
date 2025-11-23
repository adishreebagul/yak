import React, { useState, useEffect, useRef } from "react";
import { useAuthStore } from "../store/authstore";
import { useGroupStore } from "../store/groupstore";
import MessageInput from "./MessageInput";
import { Info, Trash2 } from "lucide-react";
import GroupSettingsModal from "./GroupSettingsModal";
import groupProfile from "../assets/groupProfile.png";
import { motion } from "framer-motion";
import { useChatStore } from "../store/chatstore";

const GroupChatWindow = () => {
    const { selectedGroup, getGroupMessages, groupMessages } = useGroupStore();
    const markGroupMessageAsDeleted = useGroupStore((state) => state.markGroupMessageAsDeleted)
    const clearSelectedUser = useChatStore((state) => state.clearSelectedUser);
    const clearSelectedGroup = useGroupStore((state) => state.clearSelectedGroup);

    const authUser = useAuthStore((state) => state.authUser);
    const socket = useAuthStore((state) => state.socket)
    const bottomRef = useRef();
    const [showInfo, setShowInfo] = useState(false);

    useEffect(() => {
        if (selectedGroup) getGroupMessages(selectedGroup.id);
    }, [selectedGroup]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [groupMessages]);

    useEffect(() => {
        if (!socket) return;

        socket.on("group_message_deleted", ({ messageId }) => {
            markGroupMessageAsDeleted(messageId);
        });

    }, [socket]);


    if (!selectedGroup) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                Select a group chat
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full w-full bg-black text-white">

            <div className="p-4 border-b border-gray-800 bg-[#111] flex items-center gap-2">
                <button
                    onClick={() => {
                        clearSelectedUser();
                        clearSelectedGroup();
                    }}
                    className="md:hidden mr-2 text-white"
                >
                    ←
                </button>
                <img
                    src={selectedGroup.profilePic || groupProfile}
                    alt={selectedGroup.name[0]}
                    className="w-10 h-10 rounded-full"
                />
                <h2 className="text-lg font-semibold">{selectedGroup.name}</h2>
                <button onClick={() => setShowInfo(true)}>
                    <Info className="w-5 h-5 text-cyan-300 hover:text-cyan-200 transition" />
                </button>
            </div>



            {showInfo && (
                <GroupSettingsModal onClose={() => setShowInfo(false)} />
            )}

            <div className="flex-1 overflow-y-auto p-4 pb-1 space-y-3">
                {groupMessages.map((msg) => {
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
                                        socket.emit("delete_group_message", { messageId: msg.id })
                                    }
                                    className="text-gray-400 hover:text-red-500 ml-2 "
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
                                    <iframe
                                        src={msg.content}
                                        className="w-60 h-48 rounded-lg"
                                    />
                                ) : msg.content.startsWith("http") ? (
                                    <a
                                        href={msg.content}
                                        target="_blank"
                                        className="underline text-blue-400"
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
                <div ref={bottomRef} />
            </div>

            <MessageInput />
        </div>
    );

};

export default GroupChatWindow;