import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import UserHomePagePersonal from "./user-home/UserHomePagePersonal";
import UserHomePageEnterprise from "./user-home/UserHomePageEnterprise";

const UserHomePage = () => {
  const [activeTab, setActiveTab] = useState("personal");

  // tab按钮
  const tabButtons = (
    <div className="flex border-b mb-8">
      <button
        className={
          "flex-1 py-2 text-lg font-semibold " +
          (activeTab === "personal"
            ? "border-b-2 border-blue-600 text-blue-600"
            : "text-gray-500")
        }
        onClick={() => setActiveTab("personal")}
      >
        个人用户
      </button>
      <button
        className={
          "flex-1 py-2 text-lg font-semibold " +
          (activeTab === "enterprise"
            ? "border-b-2 border-blue-600 text-blue-600"
            : "text-gray-500")
        }
        onClick={() => setActiveTab("enterprise")}
      >
        企业管理
      </button>
    </div>
  );

  // 主体内容卡片
  const card = (
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white shadow-lg rounded-2xl p-12 w-[420px] max-w-full">
      <h2 className="text-center text-2xl font-bold  mb-8">
        尾气精灵AI智能诊断系统
      </h2>
      {tabButtons}
      {activeTab === "personal" ? (
        <UserHomePagePersonal />
      ) : (
        <UserHomePageEnterprise />
      )}
    </div>
  );

  // 顶部渐变背景
  const topBg = (
    <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full" />
  );

  // 页面整体
  return (
    <div className="flex flex-col h-screen bg-gray-50">{[topBg, card]}</div>
  );
};

export default UserHomePage;
