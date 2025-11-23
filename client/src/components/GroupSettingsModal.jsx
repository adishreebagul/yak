import React, { useEffect, useState, useRef } from "react";
import { useGroupStore } from "../store/groupstore";
import { useAuthStore } from "../store/authstore";
import profile from "../assets/profile.png";
import { useNavigate } from "react-router-dom";


const GroupSettingsModal = ({ onClose }) => {
  const {
    selectedGroup,
    groupMembers,
    getGroupMembers,
    searchResults,
    searchUsers,
    clearSearch,
  } = useGroupStore();

  const { socket, authUser } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate()


  const isCreator = authUser?.id === selectedGroup?.creator_id;

  useEffect(() => {
    if (selectedGroup) {
      getGroupMembers(selectedGroup.id);
    }
  }, [selectedGroup]);

  const handleAdd = (userId) => {
    socket.emit("addToGroup", {
      groupId: selectedGroup.id,
      userId,
    });
    setSearchQuery("");
    clearSearch();
  };

  const handleRemove = (userId) => {
    socket.emit("removeFromGroup", {
      groupId: selectedGroup.id,
      userId,
    });
  };


  return (
    <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-[#111] p-4 sm:p-6 rounded-lg w-[95%] sm:w-full max-w-md max-h-[90vh] overflow-y-auto space-y-4">
        <h2 className="text-lg sm:text-xl font-semibold">Group Settings</h2>

        {/* Edit Group Button */}
        {isCreator && (
          <button
            onClick={() => navigate("/edit")}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded text-sm"
          >
            ✏️ Edit Group
          </button>
        )}


        {/* Admin Info */}
        <div className="text-sm text-gray-400">
          <p>
            Admin:{" "}
            <span className="text-white font-medium">
              {groupMembers.find((m) => m.id === selectedGroup.creator_id)?.full_name || "Unknown"}
            </span>
          </p>
          <p>
            Created:{" "}
            <span className="text-white">
              {new Date(selectedGroup.created_at).toLocaleDateString()}
            </span>
          </p>
        </div>

        {/* Group Members List */}
        <div className="space-y-2 border-t border-gray-700 pt-4">
          <h3 className="text-base sm:text-lg mb-2">Members</h3>
          {groupMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-2 border-b border-gray-700 pb-2"
            >
              <div className="flex gap-2 items-center">
                <img
                  src={member.profilePic || profile}
                  className="w-8 h-8 rounded-full"
                  alt=""
                />
                <span>
                  {member.full_name}
                  {member.id === selectedGroup.creator_id && (
                    <span className="ml-2 text-xs text-yellow-400">(Admin)</span>
                  )}
                </span>
              </div>

              {isCreator && member.id !== authUser.id && (
                <button
                  className="text-sm text-red-500 hover:text-red-600"
                  onClick={() => handleRemove(member.id)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Search to Add Members */}
        {isCreator && (
          <div className="mt-4 space-y-2">
            <input
              type="text"
              placeholder="Search users to add"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") searchUsers(searchQuery, selectedGroup.id);
              }}
              className="w-full bg-gray-800 px-3 py-1 rounded"
            />

            {searchResults.map((user) => (
              <div key={user.id} className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-white text-sm">
                  <img
                    src={user.profilePic || profile}
                    alt=""
                    className="w-7 h-7 rounded-full"
                  />
                  <span>{user.full_name}</span>
                </div>
                <button
                  className="text-green-500 hover:text-green-600 text-sm"
                  onClick={() => handleAdd(user.id)}
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full mt-4 text-sm text-gray-400 hover:text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default GroupSettingsModal;
