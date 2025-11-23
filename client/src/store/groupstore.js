import { create } from "zustand";
import { useAuthStore } from './authstore.js'
import { api } from "../services/axiosInstance.js";
import toast from "react-hot-toast";
import { useChatStore } from "./chatstore.js";


export const useGroupStore = create((set, get) => ({
    groups: [],
    groupMessages: [],
    groupMembers: [],
    selectedGroup: null,
    searchResults: [],
    isGroupsLoading: false,
    isGroupMessagesLoading: false,

    setSelectedGroup: (group) => {
        const { clearSelectedUser } = useChatStore.getState();
        clearSelectedUser();
        set({ selectedGroup: group });
        get().getGroupMessages(group.id);
    },

    clearSelectedGroup: () => set({ selectedGroup: null }),

    getGroups: async () => {
        set({ isGroupsLoading: true });
        try {
            const res = await api.get("/groups/user");
            set({ groups: res.data });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load Groups");
        } finally {
            set({ isGroupsLoading: false });
        }
    },

    getGroupMessages: async (groupId) => {
        set({ isGroupMessagesLoading: true });
        try {
            const res = await api.get(`/groups/messages/${groupId}`);
            set({ groupMessages: res.data });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load messages");
        } finally {
            set({ isGroupMessagesLoading: false });
        }
    },

    addGroupMessage: (message) => {
        set((state) => ({
            groupMessages: [...state.groupMessages, message],
        }));
    },

    sendGroupMessage: ({ content }) => {
        const socket = useAuthStore.getState().socket;
        const group = get().selectedGroup;
        const user = useAuthStore.getState().authUser;
        if (!socket || !group || !user) return;

        socket.emit("sendGroupMessage", {
            groupId: group.id,
            content,
        });
    },

    createGroup: async ({ name, memberIds }) => {
        try {
            const res = await api.post("/groups/create", {
                name,
                members: memberIds,
            });

            const newGroup = res.data;

            set((state) => ({
                groups: [...state.groups, newGroup],
                selectedGroup: newGroup,
            }));
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to create group")
        }
    },

    getGroupMembers: async (groupId) => {
        try {
            const res = await api.get(`/groups/members/${groupId}`);
            set({ groupMembers: res.data });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to fetch group members:");
        }
    },

    searchUsers: async (query, groupId) => {
        if (!query || !groupId) return;

        try {
            const res = await api.get(`/users/search?q=${query}&groupId=${groupId}`);
            set({ searchResults: res.data });
        } catch (err) {
            toast.error('Failed to search users')
            console.error("Search failed:", err);
        }
    },


    clearSearch: () => set({ searchResults: [] }),

    updateGroup: async ({ name, file }) => {

        const { selectedGroup } = get()

        try {
            const formData = new FormData();
            formData.append("name", name);
            if (file) formData.append("file", file);

            const res = await api.post(`/groups/update-group/${selectedGroup.id}`, formData, {
                withCredentials: true
            });

            // Update selectedGroup with new profile pic
            set({ selectedGroup: { ...selectedGroup, ...res.data } })

            toast.success("Group Profile updated");
        } catch (err) {
            console.error("Update profile failed:", err);
            toast.error("Update failed");
        }
    },

    markGroupMessageAsDeleted: (messageId) =>{
        set((state) => ({
            groupMessages: state.groupMessages.map((msg) =>
                msg.id === messageId ? { ...msg, deleted: 1 } : msg
            )
        }));
    },


}));