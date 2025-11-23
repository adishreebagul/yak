import { create } from 'zustand';
import toast from 'react-hot-toast';
import { api } from '../services/axiosInstance';
import io from 'socket.io-client';
import { useChatStore } from './chatstore';
import { useGroupStore } from './groupstore';

export const useAuthStore = create((set, get) => ({
    authUser: null,
    socket: null,
    isSigningUp: false,
    isLoggingIn: false,
    isLoading: true,


    init: async () => {
        try {
            const res = await api.get("/auth/me", { withCredentials: true });
            set({ authUser: res.data });
            get().connectSocket();
        } catch (err) {
            console.log("Not logged in");
            set({ authUser: null });
        } finally {
            set({ isLoading: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true });
        try {
            const res = await api.post("/auth/signup", data, { withCredentials: true });
            set({ authUser: res.data });
            toast.success("Account created successfully");
            get().connectSocket();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Signup failed");
        } finally {
            set({ isSigningUp: false });
        }
    },

    login: async (data) => {
        set({ isLoggingIn: true });
        try {
            const res = await api.post("/auth/login", data, { withCredentials: true });
            set({ authUser: res.data });
            toast.success("Logged in successfully");
            get().connectSocket();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Login failed");
        } finally {
            set({ isLoggingIn: false });
        }
    },

    logout: async () => {
        try {
            await api.post("/auth/logout");
            toast.success("Logged out successfully");
            get().disconnectSocket();
            set({ authUser: null, socket: null });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Logout failed");
        }
    },

    updateProfile: async ({ fullName, file }) => {
        const { authUser } = get();
        try {
            const formData = new FormData();
            formData.append("fullName", fullName);
            if (file) formData.append("file", file);

            const res = await api.post("/users/update-profile", formData, {
                withCredentials: true
            });
            set({ authUser: { ...authUser, ...res.data } });
            toast.success("Profile updated");
        } catch (err) {
            console.error("Update profile failed:", err);
            toast.error("Failed to update profile");
        }
    },


    connectSocket: () => {
        const { authUser, socket } = get();
        if (socket || !authUser?.id) return;

        console.log("Connecting socket for user:", authUser.id);

        const newSocket = io("http://localhost:5000", {
            query: { userId: authUser.id },
            withCredentials: true,
        });

        // 👇 Handle incoming messages
        newSocket.on("newMessage", (message) => {
            const selectedUser = useChatStore.getState().selectedUser;
            const addMessage = useChatStore.getState().addMessage;

            if (
                selectedUser &&
                (message.senderId === selectedUser.id || message.receiverId === selectedUser.id)
            ) {
                addMessage(message);
            }
        });

        newSocket.on("userTyping", ({ senderId }) => {
            useChatStore.getState().setTyping(senderId);
        });

        newSocket.on("userStoppedTyping", ({ senderId }) => {
            useChatStore.getState().removeTyping(senderId);
        });


        newSocket.on("newGroupMessage", (message) => {
            const { selectedGroup, addGroupMessage } = useGroupStore.getState();
            if (selectedGroup?.id === message.groupId) {
                addGroupMessage(message);
            }
        });

        newSocket.on("groupUpdated", ({ groupId }) => {
            const selectedGroup = useGroupStore.getState().selectedGroup;
            const getGroupMembers = useGroupStore.getState().getGroupMembers;

            if (selectedGroup?.id === groupId) {
                getGroupMembers(groupId);
            }
        });

        set({ socket: newSocket });

    },

    disconnectSocket: () => {
        const { socket } = get();
        if (socket) {
            socket.disconnect();
            set({ socket: null });
        }
    }
}));