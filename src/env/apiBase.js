const API_BASE =
  process.env.NODE_ENV === "development"
    ? "http://localhost:4000"
    : "http://47.243.71.47:4000"; // ← 用你的真实后端IP地址+端口号

export default API_BASE;
