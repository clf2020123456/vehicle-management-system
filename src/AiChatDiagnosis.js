import React, { useState } from "react";

function AiChatDiagnosis() {
  const [messages, setMessages] = useState([
    { from: "ai", text: "您好，我是AI诊断助手，请输入您的问题。" },
  ]);
  const [input, setInput] = useState("");

  function handleSend() {
    if (!input.trim()) return;
    setMessages([
      ...messages,
      { from: "user", text: input },
      { from: "ai", text: "（AI回复示例）您的问题已收到，正在分析..." },
    ]);
    setInput("");
  }

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-4">AI 聊天检测</h1>
      <div className="h-64 overflow-y-auto border p-3 mb-4 bg-gray-50 rounded">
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
      </div>
      <div className="flex">
        <input
          className="flex-1 border rounded-l px-3 py-2 focus:outline-none"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="请输入您的问题..."
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded-r hover:bg-blue-600"
          onClick={handleSend}
        >
          发送
        </button>
      </div>
    </div>
  );
}

export default AiChatDiagnosis;
