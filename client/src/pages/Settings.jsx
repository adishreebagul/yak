import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "../store/authstore";
import { useNavigate } from "react-router-dom";
import profile from "../assets/profile.png";

const pageVariants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -40, transition: { duration: 0.25 } }
};

const Settings = () => {
  const { authUser, updateProfile } = useAuthStore();
  const [fullName, setFullName] = useState(authUser.fullName || "");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({ fullName, file });
    navigate("/home");
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-black text-white flex items-center justify-center px-4 sm:px-0"
    >
      <motion.form
        onSubmit={handleSubmit}
        whileHover={{ boxShadow: "0 0 0.3rem #3b82f6" }}
        className="flex flex-col items-center bg-[#111] p-6 sm:p-8 rounded-2xl w-full max-w-md space-y-5"
      >
        <motion.h2
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="text-2xl font-bold"
        >
          Edit Profile
        </motion.h2>

        <motion.img
          src={file ? URL.createObjectURL(file) : authUser.profilePic || profile}
          alt="Profile"
          whileHover={{ scale: 1.05 }}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-brand/60 shadow-lg"
        />

        <motion.input
          key="name-input"
          type="text"
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-4 py-2 rounded bg-gray-800 text-white focus:outline-none focus:ring ring-brand/60"
        />

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => setFile(e.target.files[0])}
          className="hidden"
        />

        {/* Choose file button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => fileInputRef.current.click()}
          className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
        >
          {file ? file.name : "Choose Profile Picture"}
        </motion.button>

        {/* Save button */}
        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 py-2 rounded text-white font-semibold"
        >
          Save Changes
        </motion.button>
      </motion.form>
    </motion.div>
  );
};

export default Settings;
