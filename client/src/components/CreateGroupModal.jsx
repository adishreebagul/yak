import React, { useState, useEffect } from "react";
import { useChatStore } from "../store/chatstore";
import { useGroupStore } from "../store/groupstore";

const CreateGroupModal = ({ onClose }) => {
    const { users, getUsers } = useChatStore();
    const { createGroup } = useGroupStore();
    const [name, setName] = useState("");
    const [selectedIds, setSelectedIds] = useState([]);


    useEffect(() => {
        getUsers();
    }, []);

    const toggleUser = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
        );
    };

    const handleCreate = async () => {
        if (!name || selectedIds.length === 0) return;
        await createGroup({ name, memberIds: selectedIds });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-[#111] p-4 sm:p-6 rounded-xl w-[90%] max-w-md text-white space-y-4 max-h-[90vh] overflow-y-auto">
                <h2 className="text-lg sm:text-xl font-semibold">Create Group</h2>

                <input
                    type="text"
                    placeholder="Group name"
                    className="w-full p-2 text-sm sm:text-base rounded bg-gray-800"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <div className="max-h-48 overflow-y-auto space-y-1">
                    {users.map((user) => (
                        <label key={user.id} className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(user.id)}
                                onChange={() => toggleUser(user.id)}
                            />
                            {user.full_name}
                        </label>
                    ))}
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCreate}
                        className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
                    >
                        Create
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateGroupModal;
