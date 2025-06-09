import React from "react";

const Dashboard = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      <main className="flex-1 p-10">
        <h1 className="text-2xl font-semibold mb-6">
          欢迎使用尾气精灵AI智能诊断系统
        </h1>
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
