import React from "react";

const TypingBubble = ({ isSender }) => {
  return (
    <div className={`flex ${isSender ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[100px] px-4 py-2 rounded-2xl text-sm flex gap-1 ${isSender
          ? "bg-[#2C2C28] text-[#EDECEB] rounded-br-none"
          : "bg-[#3C3C3A] text-[#EDECEB] rounded-bl-none"
          }`}
      >
        <span className="dot w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.3s]"></span>
        <span className="dot w-2 h-2 rounded-full bg-white animate-bounce [animation-delay:-0.15s]"></span>
        <span className="dot w-2 h-2 rounded-full bg-white animate-bounce"></span>
      </div>
    </div>
  );
};

export default TypingBubble;
