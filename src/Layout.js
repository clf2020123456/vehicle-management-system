import React, { useState, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";

const Layout = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [username, setUsername] = useState("用户");
  const navigate = useNavigate();
  const location = useLocation();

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

  // 判断当前路径是否匹配，返回对应的className
  const getLinkClass = (path) => {
    return location.pathname === path
      ? "block bg-blue-700 px-3 py-2 rounded font-bold"
      : "block hover:bg-blue-600 px-3 py-2 rounded";
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* 侧边栏 */}
      <aside className="w-64 bg-gradient-to-b from-blue-500 to-teal-500 text-white p-6">
        <h2 className="text-xl font-bold mb-6">尾气精灵AI智能诊断系统</h2>
        <nav className="space-y-4">
          <Link to="/inspection" className={getLinkClass("/inspection")}>
            检测单
          </Link>
          <Link to="/store" className={getLinkClass("/store")}>
            门店管理
          </Link>
          <Link to="/device" className={getLinkClass("/device")}>
            设备管理
          </Link>
          {/*           <Link
            to="/report"
            className="block hover:bg-blue-600 px-3 py-2 rounded"
          >
            报表管理
          </Link> */}
          <Link to="/ai" className={getLinkClass("/ai")}>
            AI诊断
          </Link>
          <Link to="/users" className={getLinkClass("/users")}>
            平台用户
          </Link>
        </nav>
      </aside>

      {/* 顶部+内容 */}
      <div className="flex-1 flex flex-col">
        {/* 顶部栏 */}
        <header className="flex justify-end items-center bg-gradient-to-r from-blue-500 to-teal-500 px-6 py-4">
          <div className="relative">
            <div
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <span className="text-white font-semibold">{username}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {React.createElement(
              "button",
              {
                className:
                  "ml-6 bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-all duration-300",
                onClick: function () {
                  navigate("/user-home/enterprise-tab");
                },
              },
              "返回"
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-4 text-center text-lg font-semibold text-gray-700">
            尾气精灵AI智能诊断系统
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
