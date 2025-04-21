import React from "react";

const Dashboard = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* 侧边栏 */}
      <aside className="w-64 bg-blue-700 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">汽车管理系统</h2>
        <nav className="space-y-4">
          <div className="hover:bg-blue-800 px-3 py-2 rounded cursor-pointer">
            首页
          </div>
          <div className="hover:bg-blue-800 px-3 py-2 rounded cursor-pointer">
            车辆管理
          </div>
          <div className="hover:bg-blue-800 px-3 py-2 rounded cursor-pointer">
            司机管理
          </div>
          <div className="hover:bg-blue-800 px-3 py-2 rounded cursor-pointer">
            维修记录
          </div>
          <div className="hover:bg-blue-800 px-3 py-2 rounded cursor-pointer">
            系统设置
          </div>
        </nav>
      </aside>

      {/* 主区域 */}
      <main className="flex-1 p-10">
        <h1 className="text-2xl font-semibold mb-6">欢迎使用汽车管理系统</h1>
        <div className="grid grid-cols-3 gap-6">
          <Card title="车辆总数" value="128" />
          <Card title="维修中" value="12" />
          <Card title="司机数量" value="36" />
        </div>
      </main>
    </div>
  );
};

const Card = ({ title, value }) => (
  <div className="bg-white shadow rounded p-6">
    <h3 className="text-gray-600 text-sm">{title}</h3>
    <p className="text-3xl font-bold mt-2">{value}</p>
  </div>
);

export default Dashboard;
