import { useState, useRef } from 'react';
import { SendHorizontal, Paperclip, X } from 'lucide-react';
import { useChatStore } from '../store/chatstore';
import { useAuthStore } from '../store/authstore';
import { useGroupStore } from '../store/groupstore';
import { api } from '../services/axiosInstance';

const MessageInput = () => {
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const typingTimeout = useRef(null);

  const sendMessage = useChatStore((state) => state.sendMessage);
  const selectedUser = useChatStore((state) => state.selectedUser);

  const sendGroupMessage = useGroupStore((state) => state.sendGroupMessage);
  const selectedGroup = useGroupStore((state) => state.selectedGroup);

  const socket = useAuthStore((state) => state.socket);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    // Typing logic (for DM only)
    if (!socket || !selectedUser || selectedGroup) return;

    socket.emit("typing", { receiverId: selectedUser.id });

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { receiverId: selectedUser.id });
    }, 500);
  };

  const handleFileChange = async (e) => {
    const uploaded = e.target.files[0];
    if (uploaded) setFile(uploaded);
  };

  const handleSend = async () => {
    if (!message.trim() && !file) return;

    let mediaUrl = null;
    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await api.post("/media/upload", formData);
        mediaUrl = res.data.url;
      } catch (err) {
        console.error("Media upload failed:", err);
        return;
      }
    }

    const content = mediaUrl || message;

    if (selectedGroup) {
      sendGroupMessage({ content });
    } else if (selectedUser) {
      sendMessage({ content });
    }

    setMessage('');
    setFile(null);
  };

  const renderPreview = () => {
    if (!file) return null;

    const url = URL.createObjectURL(file);

    if (file.type.startsWith("image/")) {
      return (
        <div className="relative w-32">
          <img src={url} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
          <button
            onClick={() => setFile(null)}
            className="absolute top-0 right-0 bg-black/60 p-1 rounded-bl"
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    if (file.type.startsWith("video/")) {
      return (
        <div className="relative w-32">
          <video src={url} controls className="w-full h-32 rounded-lg" />
          <button
            onClick={() => setFile(null)}
            className="absolute top-0 right-0 bg-black/60 p-1 rounded-bl"
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    if (file.type === "application/pdf") {
      return (
        <div className="relative w-32 bg-gray-900 text-sm text-white rounded-lg h-32 flex items-center justify-center">
          <span>📄 {file.name}</span>
          <button
            onClick={() => setFile(null)}
            className="absolute top-0 right-0 bg-black/60 p-1 rounded-bl"
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    return (
      <div className="relative w-32 bg-gray-900 text-sm text-white rounded-lg h-32 flex items-center justify-center">
        <span>{file.name}</span>
        <button
          onClick={() => setFile(null)}
          className="absolute top-0 right-0 bg-black/60 p-1 rounded-bl"
        >
          <X size={14} />
        </button>
      </div>
    );
  };

  return (
    <div className="w-full px-4 py-3 border-t border-gray-800 bg-[#0e0e0e]">
      {file && <div className="mb-3">{renderPreview()}</div>}

      <div className="flex items-center max-w-3xl mx-auto bg-[#222221] rounded-full px-4 py-2 gap-2">
        <button onClick={() => fileInputRef.current.click()} className="text-gray-400 hover:text-white">
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          type="file"
          name='file'
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          
        />

        <input
          type="text"
          value={message}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="flex-1 bg-transparent outline-none text-sm text-[#EDECEB] placeholder-[#7C7C7A]"
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />

        <button
          onClick={handleSend}
          className="ml-1 text-[#7C7C7A] hover:text-[#C4807C] transition"
        >
          <SendHorizontal className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
