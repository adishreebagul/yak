import { create } from "zustand";
import toast from "react-hot-toast";
import { api } from "../services/axiosInstance";
import { useAuthStore } from './authstore.js'
import { useGroupStore } from "./groupstore.js";


export const useChatStore = create((set, get) => ({
    messages: [],
    users: [],
    selectedUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,
    userStatus: {},
    typingUsers: [],
    searchResults: [],



    setSelectedUser: (user) => {
        const { clearSelectedGroup } = useGroupStore.getState();
        clearSelectedGroup()
        set({ selectedUser: user });
        get().getMessages(user.contact_id); // fetch messages when user is selected
    },

    clearSelectedUser: () => set({ selectedUser: null }),


    addMessage: (message) => {
        set((state) => ({
            messages: [...state.messages, message]
        }));
    },

    getUsers: async () => {
        set({ isUsersLoading: true });
        try {
            const res = await api.get("/users/sidebar");
            set({ users: res.data });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load users");
        } finally {
            set({ isUsersLoading: false });
        }
    },

    getUserStatus: async (userId) => {
        try {
            const res = await api.get(`/users/status/${userId}`);
            set((state) => ({
                userStatus: {
                    ...state.userStatus,
                    [userId]: res.data,
                }
            }));
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load status");
        }
    },

    getMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try {
            const res = await api.get(`/messages/${userId}`);
            set({ messages: res.data });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load messages");
        } finally {
            set({ isMessagesLoading: false });
        }
    },

    sendMessage: ({ content }) => {
        const { selectedUser } = get();
        const socket = useAuthStore.getState().socket;

        if (!selectedUser || !socket) return;

        socket.emit("sendMessage", {
            receiverId: selectedUser.id,
            content,
        });
    },

    setTyping: (userId) => {
        set((state) => ({
            typingUsers: [...new Set([...state.typingUsers, userId])]
        }));
    },

    removeTyping: (userId) => {
        set((state) => ({
            typingUsers: state.typingUsers.filter((id) => id !== userId)
        }));
    },

    markMessageAsDeleted: (messageId) => {
        set((state) => ({
            messages: state.messages.map((msg) =>
                msg.id === messageId ? { ...msg, deleted: 1 } : msg
            )
        }));
    },

    searchUsers: async (query) => {
        if (!query) return;

        try {
            const res = await api.get(`/users/searchUsers?q=${query}`);
            set({ searchResults: res.data });
            return res.data
        } catch (err) {
            set({ searchResults: [] })
            toast.error('Failed to search users')
            console.error("Search failed:", err);
        }
    },

    addUserToSidebar: (newUser) => {
        console.log("Adding to sidebar:", newUser);
        set((state) => ({
            users: [...state.users, newUser],
        }));
    }





}));
