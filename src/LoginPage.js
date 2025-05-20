import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);

  const navigate = useNavigate();

  const handleLogin = () => {
    if (username === "1234" && password === "1234") {
      setLoginSuccess(true);
      setErrorMsg("");

      localStorage.setItem("loginUser", username); // 保存用户名

      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } else {
      setErrorMsg("用户名或密码错误");
      setLoginSuccess(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>

      {/* 登陆框 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-md rounded-lg p-10 w-[380px]">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-8">
            汽车管理系统
          </h2>

          {/* 用户名 */}
          <div className="flex items-center border-b-2 border-gray-200 py-2 mb-4">
            <span className="px-3 text-gray-500">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M16 14a4 4 0 0 0-8 0" />
                <circle cx="12" cy="8" r="4" />
              </svg>
            </span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              className="w-full px-4 py-2 text-gray-700 focus:outline-none"
            />
          </div>

          {/* 密码 */}
          <div className="flex items-center border-b-2 border-gray-200 py-2 mb-6">
            <span className="px-3 text-gray-500">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 15v2m0-6v2m6 4V9a6 6 0 1 0-12 0v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2z" />
              </svg>
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full px-4 py-2 text-gray-700 focus:outline-none"
            />
          </div>

          {/* 提示信息 */}
          {errorMsg && (
            <div className="text-red-500 text-sm mb-4 text-center">
              {errorMsg}
            </div>
          )}
          {loginSuccess && (
            <div className="text-green-600 text-sm mb-4 text-center">
              登录成功，正在跳转...
            </div>
          )}

          {/* 登录按钮 */}
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300"
          >
            登录
          </button>

          {/* 切换注册页面按钮 */}
          <button
            onClick={() => navigate("/register")}
            className="w-full bg-teal-500 text-white py-3 rounded-lg mt-4 hover:bg-teal-600 transition-all duration-300"
          >
            注册
          </button>

          {/* 切换忘记密码页面按钮 */}
          <button
            onClick={() => navigate("/forgot-password")}
            className="w-full bg-teal-500 text-white py-3 rounded-lg mt-4 hover:bg-teal-600 transition-all duration-300"
          >
            忘记密码
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
