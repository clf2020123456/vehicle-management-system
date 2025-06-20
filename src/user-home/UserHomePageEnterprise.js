import React from "react";
import { useNavigate } from "react-router-dom";

const UserHomePageEnterprise = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "user";

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const topBg = (
    <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full" />
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {topBg}
      <div className="flex flex-col gap-6 p-12 w-[420px] max-w-full mx-auto mt-[-10rem] bg-white shadow-lg rounded-2xl">
        <h2 className="text-center text-2xl font-bold mb-8">
          尾气精灵AI智能诊断系统
        </h2>
        <div className="grid grid-cols-2 gap-6">
          <button
            className="flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full"
            onClick={() => navigate("/repair-level-register")}
          >
            <img
              src="/illustrations/maintenance.png"
              alt="维修登记"
              className="w-16 h-16 object-contain rounded-md"
            />
            <span className="text-base font-medium text-black whitespace-nowrap">
              维修登记
            </span>
          </button>
          <button
            className="flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full"
            onClick={() => navigate("/inspection-list")}
          >
            <img
              src="/illustrations/inspection.png"
              alt="尾气检测"
              className="w-16 h-16 object-contain rounded-md"
            />
            <span className="text-base font-medium text-black whitespace-nowrap">
              尾气检测
            </span>
          </button>
          <button
            className="flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full"
            onClick={() => navigate("/ai-diagnosis")}
          >
            <img
              src="/illustrations/diagnosis.png"
              alt="尾气AI诊断"
              className="w-16 h-16 object-contain rounded-md"
            />
            <span className="text-base font-medium text-black whitespace-nowrap">
              尾气AI诊断
            </span>
          </button>
          {role === "vip" && (
            <button
              className="flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full"
              onClick={() => navigate("/inspection")}
            >
              <img
                src="/illustrations/center.png"
                alt="超级管理中心"
                className="w-16 h-16 object-contain rounded-md"
              />
              <span className="text-base font-medium text-black whitespace-nowrap">
                超级管理中心
              </span>
            </button>
          )}
        </div>
        <button
          className="w-full bg-sky-500 text-white py-3 rounded-lg hover:bg-sky-600 transition-all duration-300 mt-2"
          onClick={handleLogout}
        >
          退出登录
        </button>
      </div>
    </div>
  );
};

export default UserHomePageEnterprise;
