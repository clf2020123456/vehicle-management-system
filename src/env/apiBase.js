// src/env/apiBase.js
import axios from "axios";

const apiBase = axios.create({
  baseURL:
    process.env.REACT_APP_API_BASE_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:4000"
      : "https://www.motortestai.com"),
  timeout: 0, // 禁用超时
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ 新增：WebSocket 地址常量
export const WS_BASE_URL =
  process.env.REACT_APP_WS_BASE_URL ||
  (process.env.NODE_ENV === "development"
    ? "ws://localhost:4000/wss"
    : "wss://www.motortestai.com/wss");

export default apiBase;
