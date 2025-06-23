// src/env/apiBase.js
import axios from "axios";

const apiBase = axios.create({
  baseURL:
    process.env.REACT_APP_API_BASE_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:4000"
      : "http://www.motortestai.com"), // ← 真实后端地址
  timeout: 0,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiBase;
