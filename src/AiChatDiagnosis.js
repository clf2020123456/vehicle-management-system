import React, { useState, useRef, useEffect } from "react";

function AiChatDiagnosis() {
  const [messages, setMessages] = useState([
    { from: "ai", text: "您好，我是AI诊断助手，请输入您的问题。" },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    if (!input.trim()) return;
    setMessages([
      ...messages,
      { from: "user", text: input },
      { from: "ai", text: "（AI回复示例）您的问题已收到，正在分析..." },
    ]);
    setInput("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>

      {/* 聊天检测卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-md rounded-lg p-10 w-[380px]">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-8">
            AI 聊天检测
          </h2>
          {/* 聊天消息区 */}
          <div className="h-64 overflow-y-auto border rounded mb-6 bg-gray-50 p-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={
                  msg.from === "user"
                    ? "text-right mb-2"
                    : "text-left mb-2 text-blue-600"
                }
              >
                <span>{msg.text}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          {/* 输入区 */}
          <div className="flex">
            <input
              className="flex-1 border rounded-l px-3 py-2 focus:outline-none"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请输入您的问题..."
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-r hover:bg-blue-700 transition-all duration-300"
              onClick={handleSend}
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AiChatDiagnosis;
