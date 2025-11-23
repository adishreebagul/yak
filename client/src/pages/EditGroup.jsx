import React, { useState, useRef } from 'react';
import { useGroupStore } from '../store/groupstore';
import { useAuthStore } from '../store/authstore';
import { useNavigate } from 'react-router-dom';
import groupProfile from "../assets/groupProfile.png";

const EditGroup = () => {
  const { selectedGroup, updateGroup } = useGroupStore();
  const authUser = useAuthStore((state) => state.authUser);
  const navigate = useNavigate();

  const [name, setName] = useState(selectedGroup?.name || "");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const isCreator = authUser?.id === selectedGroup?.creator_id;
  

  const handleGroupUpdate = async (e) => {
    e.preventDefault();
    await updateGroup({ name, file});
    navigate("/home");
  };

  if (!isCreator) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>You are not authorized to edit this group.</p>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <form
        onSubmit={handleGroupUpdate}
        className="flex flex-col items-center bg-[#111] p-6 rounded-lg w-full max-w-md space-y-4"
      >
        <h2 className="text-xl font-semibold">Edit Group</h2>

        <img
          src={selectedGroup.profilePic || groupProfile}
          alt="Group"
          className="w-24 h-24 rounded-full object-cover border border-gray-700"
        />

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-gray-800 px-4 py-2 rounded text-white"
          placeholder="Group Name"
        />

        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => setFile(e.target.files[0])}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded w-full"
        >
          {file ? file.name : "Choose Group Picture"}
        </button>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded text-white"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default EditGroup;
