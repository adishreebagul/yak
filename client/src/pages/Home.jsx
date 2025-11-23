import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import GroupChatWindow from "../components/GroupChatWindow";
import { useAuthStore } from "../store/authstore";
import { useChatStore } from "../store/chatstore";
import { useGroupStore } from "../store/groupstore";
import { Settings } from "lucide-react";
import { useState, useEffect } from "react";



const Home = () => {

  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const selectedUser = useChatStore((state) => state.selectedUser);
  const selectedGroup = useGroupStore((state) => state.selectedGroup);

  const [isChatOpenOnMobile, setIsChatOpenOnMobile] = useState(false);


  useEffect(() => {
  if (selectedUser || selectedGroup) {
    setIsChatOpenOnMobile(true);
  } else {
    setIsChatOpenOnMobile(false);
  }
}, [selectedUser, selectedGroup]);


  const handleLogout = async () => {
    await logout();
  };
  

  const goToSettings = () => {
    navigate("/settings");
  };

  return (
    <div className="h-screen bg-black text-white flex flex-col md:flex-row">
      {/* Sidebar */}
      <div
        className={`
      ${isChatOpenOnMobile ? "hidden" : "block"}
      md:block 
      w-full md:w-[340px] 
      h-full border-r border-gray-800 bg-[#111] overflow-y-auto
    `}
      >
        <Sidebar />
      </div>

      {/* Chat Window */}
      <main
        className={`
      ${isChatOpenOnMobile ? "block" : "hidden"}
      md:block 
      flex-1 h-full relative overflow-hidden
    `}
      >
        {selectedGroup ? (
          <GroupChatWindow />
        ) : selectedUser ? (
          <ChatWindow />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Select a conversation to begin
          </div>
        )}

        {/* Settings and Logout Buttons */}
        <div className="absolute top-4 right-4 flex items-center gap-3 z-10">
          <button onClick={goToSettings}>
            <Settings className="w-5 h-5 text-white hover:text-gray-300" />
          </button>
          <button
            onClick={handleLogout}
            className="text-sm bg-red-600 hover:bg-red-700 px-4 py-1 rounded-md"
          >
            Logout
          </button>
          
        </div>
      </main>
    </div>


  );
};

export default Home;