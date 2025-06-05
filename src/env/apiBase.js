// src/env/apiBase.js
import axios from "axios";

const apiBase = axios.create({
  baseURL:
    process.env.NODE_ENV === "development"
      ? "http://localhost:4000"
      : "https://www.motortestai.com:4000", // ← 你的真实后端地址
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiBase;
