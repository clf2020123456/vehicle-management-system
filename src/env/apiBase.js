// src/env/apiBase.js
import axios from "axios";

const apiBase = axios.create({
  baseURL:
    process.env.REACT_APP_API_BASE_URL ||
    (process.env.NODE_ENV === "development"
      ? "https://www.motortestai.com/api"
      : "https://www.motortestai.com/api"), // ← 你的真实后端地址
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiBase;
