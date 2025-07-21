import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTools,
  FaHeartbeat,
  FaLaptopMedical,
  FaUserShield,
} from "react-icons/fa";
const UserHomePageEnterprise = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "user";
  const [showRepairOptions, setShowRepairOptions] = React.useState(false);

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div className="flex flex-col h-screen bg-[#080532] items-center justify-center text-white">
      <div className="flex flex-col gap-6 p-12 w-[420px] max-w-full shadow-lg rounded-2xl">
        <h2 className="text-center text-2xl font-bold mb-8 text-white">
          尾气精灵AI智能诊断系统
        </h2>

        <div className="grid grid-cols-1 gap-6">
          {!showRepairOptions && (
            <>
              <button
                className="flex flex-col items-center justify-center bg-gradient-to-br from-[#8D6CFF] to-[#5196FF] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                onClick={() => setShowRepairOptions(!showRepairOptions)}
              >
                <FaTools size={36} className="mb-2" />
                <span className="text-base font-medium whitespace-nowrap">
                  维修登记
                </span>
              </button>
            </>
          )}

          {showRepairOptions && (
            <div className="flex flex-col gap-6 mt-2">
              <button
                className="flex flex-col items-center justify-center bg-gradient-to-br from-[#FFCB52] to-[#FFB200] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                onClick={() => navigate("/repair-level-register")}
              >
                <FaTools size={36} className="mb-2" />
                <span className="text-base font-medium whitespace-nowrap">
                  车 辆 登 记
                </span>
              </button>

              <button
                className="flex flex-col items-center justify-center bg-gradient-to-br from-[#4FB6FF] to-[#678DFF] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                onClick={() => navigate("/vehicle-check")}
              >
                <FaUserShield size={36} className="mb-2" />
                <span className="text-base font-medium whitespace-nowrap">
                  车 辆 查 间
                </span>
              </button>
            </div>
          )}

          {!showRepairOptions && (
            <>
              {/* 2. AI尾气检测 */}
              <button
                className="flex flex-col items-center justify-center bg-gradient-to-br from-[#FFCB52] to-[#FFB200] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                onClick={() => navigate("/inspection-list")}
              >
                <FaHeartbeat size={36} className="mb-2" />
                <span className="text-base font-medium whitespace-nowrap">
                  AI尾气检测
                </span>
              </button>

              {/* 3. 尾气AI诊断 */}
              <button
                className="flex flex-col items-center justify-center bg-gradient-to-br from-[#3ED4F3] to-[#38A4F3] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                onClick={() => navigate("/ai-diagnosis")}
              >
                <FaLaptopMedical size={36} className="mb-2" />
                <span className="text-base font-medium whitespace-nowrap">
                  尾气AI诊断
                </span>
              </button>
            </>
          )}

          {!showRepairOptions && role === "vip" && (
            <button
              className="flex flex-col items-center justify-center bg-gradient-to-br from-[#4FB6FF] to-[#678DFF] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
              onClick={() => navigate("/inspection")}
            >
              <FaUserShield size={36} className="mb-2" />
              <span className="text-base font-medium whitespace-nowrap">
                超级管理中心
              </span>
            </button>
          )}
        </div>

        {showRepairOptions ? (
          <button
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 rounded-lg hover:brightness-110 transition duration-300 mt-2"
            onClick={() => setShowRepairOptions(false)}
          >
            返回
          </button>
        ) : (
          <button
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 rounded-lg hover:brightness-110 transition duration-300 mt-2"
            onClick={handleLogout}
          >
            退出登录
          </button>
        )}
      </div>
    </div>
  );
};

export default UserHomePageEnterprise;
