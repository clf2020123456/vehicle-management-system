import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTools,
  FaHeartbeat,
  FaLaptopMedical,
  FaUserShield,
} from "react-icons/fa";
const UserHomePagePersonal = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };
  const role = localStorage.getItem("role") || "user";
  const topBg = (
    <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full" />
  );

  return (
    <div className="flex flex-col h-screen bg-[#080532] items-center justify-center text-white">
      <div className="flex flex-col gap-6 p-12 w-[420px] max-w-full shadow-lg rounded-2xl">
        <h2 className="text-center text-2xl font-bold mb-8 text-white">
          尾气精灵AI智能诊断系统
        </h2>

        <div className="grid grid-cols-2 gap-6">
          {/* 1. 维修登记 */}
          <button
            className="flex flex-col items-center justify-center bg-gradient-to-br from-[#8D6CFF] to-[#5196FF] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
            onClick={() => navigate("/repair-level-register")}
          >
            <FaTools size={36} className="mb-2" />
            <span className="text-base font-medium whitespace-nowrap">
              维修登记
            </span>
          </button>

          {/* 2. AI尾气检测 */}
          <button
            className="flex flex-col items-center justify-center  bg-gradient-to-br from-[#FFCB52] to-[#FFB200]  text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
            onClick={() => navigate("/inspection-list")}
          >
            <FaHeartbeat size={36} className="mb-2" />
            <span className="text-base font-medium whitespace-nowrap">
              AI尾气检测
            </span>
          </button>

          {/* 3. 尾气AI诊断 */}
          <button
            className="flex flex-col items-center justify-center    bg-gradient-to-br from-[#3ED4F3] to-[#38A4F3] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
            onClick={() => navigate("/ai-diagnosis")}
          >
            <FaLaptopMedical size={36} className="mb-2" />
            <span className="text-base font-medium whitespace-nowrap">
              尾气AI诊断
            </span>
          </button>

          {/* 4. 超级管理中心（仅VIP可见） */}
          {role === "vip" && (
            <button
              className="flex flex-col items-center justify-center bg-gradient-to-br from-[#4FB6FF] to-[#678DFF]  text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
              onClick={() => navigate("/inspection")}
            >
              <FaUserShield size={36} className="mb-2" />
              <span className="text-base font-medium whitespace-nowrap">
                超级管理中心
              </span>
            </button>
          )}
        </div>

        <button
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 rounded-lg hover:brightness-110 transition duration-300 mt-2"
          onClick={handleLogout}
        >
          退出登录
        </button>
      </div>
    </div>
  );
};

export default UserHomePagePersonal;
