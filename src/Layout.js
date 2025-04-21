import React, { useState, useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";

const Layout = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [username, setUsername] = useState("用户");
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("loginUser");
    if (savedUser) {
      setUsername(savedUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* 侧边栏 */}
      <aside className="w-64 bg-blue-700 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">汽车管理系统</h2>
        <nav className="space-y-4">
          <Link
            to="/dashboard"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            首页
          </Link>
          <Link
            to="/inspection"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            检测单管理
          </Link>
          <Link
            to="/store"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            门店管理
          </Link>
          <Link
            to="/device"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            设备管理
          </Link>
          <Link
            to="/report"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            报表管理
          </Link>
          <Link to="/ai" className="block hover:bg-blue-800 px-3 py-2 rounded">
            AI诊断
          </Link>
          <Link
            to="/users"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            平台用户
          </Link>
          <Link
            to="/platform"
            className="block hover:bg-blue-800 px-3 py-2 rounded"
          >
            接入平台
          </Link>
        </nav>
      </aside>

      {/* 顶部+内容 */}
      <div className="flex-1 flex flex-col">
        {/* 顶部栏 */}
        <header className="flex justify-end items-center bg-blue-500 px-6 py-4 relative">
          <div className="relative">
            <div
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
                alt="avatar"
                className="w-8 h-8 rounded-full"
              />
              <span className="text-white font-semibold">{username}</span>
            </div>

            {/* 下拉菜单 */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-32 bg-white shadow rounded z-10">
                <Link
                  to="/profile"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  👤 个人中心
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  ⏻ 退出登录
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
