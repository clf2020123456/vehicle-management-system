import React from "react";

const LoginPage = () => {
  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* 顶部蓝色背景 */}
      <div className="bg-blue-500 h-[40%] w-full"></div>

      {/* 登陆框 */}
      <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-lg rounded-md p-8 w-[350px]">
          <h2 className="text-center text-lg font-semibold text-gray-800 mb-6">
            汽车管理系统
          </h2>

          {/* 用户名 */}
          <div className="flex items-center border rounded mb-4">
            <span className="px-3 text-gray-500">
              <svg
                className="w-4 h-4"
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
              placeholder="请输入手机号"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          {/* 密码 */}
          <div className="flex items-center border rounded mb-6">
            <span className="px-3 text-gray-500">
              <svg
                className="w-4 h-4"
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
              placeholder="请输入密码"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          {/* 登录按钮 */}
          <button className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">
            登录系统
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
