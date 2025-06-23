// src/env/apiBase.js
import axios from "axios";

const apiBase = axios.create({
  baseURL:
    process.env.REACT_APP_API_BASE_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:4000"
      : "https://www.motortestai.com"), // ← 你的真实后端地址
  timeout: 0, // 禁用超时，允许无限等待
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiBase;
