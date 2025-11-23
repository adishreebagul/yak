import React, { useEffect, useState } from "react";
import { useChatStore } from "../store/chatstore";
import { useGroupStore } from "../store/groupstore";
import { useAuthStore } from "../store/authstore";
import CreateGroupModal from "./CreateGroupModal";
import profile from '../assets/profile.png'
import groupProfile from "../assets/groupProfile.png"
import { motion } from "framer-motion";
import toast from "react-hot-toast";


const Sidebar = () => {
    const [activeTab, setActiveTab] = useState("private");
    const socket = useAuthStore((state) => state.socket)
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const { getUsers, users, selectedUser, setSelectedUser, searchResults, searchUsers } = useChatStore();
    const { getGroups, groups, selectedGroup, setSelectedGroup } = useGroupStore();
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        getUsers();
        getGroups();
    }, []);

    useEffect(() => {
        const runSearch = async () => {
            if (query.trim()) {
                const foundUsers = await searchUsers(query);
                setResults(foundUsers);
                console.log("results", foundUsers);

            } else {
                setResults([]);
            }
        };

        runSearch();
    }, [query]);

    useEffect(() => {
        if (!socket) return;

        const handleContactAdded = (user) => {
            console.log("Received contact_added:", user);
            useChatStore.getState().addUserToSidebar(user);
        };

        const handleAddedBy = (me) => {
            console.log("Received added_by:", me);
            useChatStore.getState().addUserToSidebar(me);
        };

        socket.on("contact_added", handleContactAdded);
        socket.on("added_by", handleAddedBy);

        toast.success("Contact added successfully!");


        return () => {
            socket.off("contact_added", handleContactAdded);
            socket.off("added_by", handleAddedBy);
        };
    }, [socket]);




    const handleAddContact = (name) => {
        socket.emit("add_contact", { contactName: name });
        setQuery(""); // Clear input
        setResults([]); // Hide dropdown
    };

    const isSelected = (id) => {
        return activeTab === "private"
            ? selectedUser?.id === id
            : selectedGroup?.id === id;
    };

    return (
        <motion.aside initial={{ x: -250, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 80 }}
            className="w-full md:w-[300px] h-full bg-[] text-white border-r border-gray-800 flex flex-col">

            <header className="flex justify-between items-center p-4 border-b border-gray-800">
                <h1 className="text-xl font-semibold">Chats</h1>
                <div className="flex gap-2">
                    <button
                        className={`text-sm px-3 py-1 rounded ${activeTab === "private" ? "bg-gray-800" : "bg-gray-700"}`}
                        onClick={() => setActiveTab("private")}
                    >
                        Private
                    </button>
                    <button
                        className={`text-sm px-3 py-1 rounded ${activeTab === "group" ? "bg-gray-800" : "bg-gray-700"}`}
                        onClick={() => setActiveTab("group")}
                    >
                        Group
                    </button>
                </div>
            </header>

            {activeTab === "private" &&
                <input
                    type="text"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search by username"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    name="searchuser"
                />}

            {/* Search results dropdown */}
            {results && results.length > 0 && (
                <ul className="mt-2 bg-gray-700 shadow rounded-md overflow-hidden">
                    {results.map((user) => (
                        <li
                            key={user.id}
                            className="px-3 py-2 border-1 hover:bg-gray-900 cursor-pointer"
                        >
                            <div className="flex items-center gap-2 text-white">
                                <img
                                    src={user.profilePic || "/default.png"}
                                    alt="Profile"
                                    className="w-6 h-6 rounded-full"
                                />
                                <span>{user.full_name}</span>
                                <div>
                                    <button className="bg-green-400 px-3.5 rounded-full ml-18" onClick={() => handleAddContact(user.full_name)}>+Add</button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* Scrollable user/group list */}
            <div className="flex-1 overflow-y-auto">
                <ul className="divide-y divide-gray-800">
                    {activeTab === "private" &&
                        users.map((user) => (
                            <li
                                key={user.contact_id || user.id}
                                className={`flex items-center gap-3 px-4 py-3 text-white cursor-pointer hover:bg-gray-900 ${isSelected(user.id) ? "bg-gray-800" : ""}`}
                                onClick={() => setSelectedUser(user)}
                            >
                                <img
                                    src={user.profilePic || profile}
                                    alt={user.full_name}
                                    className="w-10 h-10 rounded-full"
                                />
                                <div className="flex-1">
                                    <span className="font-medium">{user.full_name}</span>
                                </div>
                            </li>
                        ))}

                    {activeTab === "group" &&
                        groups.map((group) => (
                            <li
                                key={group.id}
                                className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-900 ${isSelected(group.id) ? "bg-gray-800" : ""}`}
                                onClick={() => setSelectedGroup(group)}
                            >
                                <img
                                    src={group.profilePic || groupProfile}
                                    className="w-10 h-10 rounded-full object-cover"
                                    alt="Group"
                                />
                                <div className="flex-1">
                                    <span className="font-medium">{group.name}</span>
                                </div>
                            </li>
                        ))}
                </ul>
            </div>

            {/* Footer */}
            {activeTab === "group" &&
                <motion.div className="p-3">
                    <button
                       className="w-full px-4 py-2 bg-gradient-to-r from-[#2C2C28] to-[#3C3C3A] hover:shadow-inner hover:shadow-[#5A5A55]/50 border border-[#4A4A45] transition-all rounded text-white"
                        onClick={() => setShowModal(true)}
                    >
                        + New Group
                    </button>
                </motion.div>}


            {showModal && <CreateGroupModal onClose={() => setShowModal(false)} />}
        </motion.aside>

    );
};

export default Sidebar;
