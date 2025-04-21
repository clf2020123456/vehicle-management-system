import React from "react";
import { Link, Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* 侧边栏 */}
      <aside className="w-64 bg-blue-700 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">汽车管理系统</h2>
        <nav className="space-y-4">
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

      {/* 内容区 */}
      <main className="flex-1 p-10 overflow-auto">
        <Outlet /> {/* 子页面将渲染在这里 */}
      </main>
    </div>
  );
};

export default Layout;
