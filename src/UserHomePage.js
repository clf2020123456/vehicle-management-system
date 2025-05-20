import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserHomePage = () => {
  const [activeTab, setActiveTab] = useState("personal");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    navigate("/login");
  };

  // tab按钮
  const tabButtons = React.createElement(
    "div",
    { className: "flex border-b mb-8" },
    [
      React.createElement(
        "button",
        {
          key: "personal",
          className:
            "flex-1 py-2 text-lg font-semibold " +
            (activeTab === "personal"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500"),
          onClick: () => setActiveTab("personal"),
        },
        "个人用户"
      ),
      React.createElement(
        "button",
        {
          key: "enterprise",
          className:
            "flex-1 py-2 text-lg font-semibold " +
            (activeTab === "enterprise"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500"),
          onClick: () => setActiveTab("enterprise"),
        },
        "企业管理"
      ),
    ]
  );

  // 个人用户tab内容
  const personalTabContent = React.createElement(
    "div",
    { className: "flex flex-col gap-6" },
    [
      React.createElement(
        "button",
        {
          key: "diagnosis",
          className:
            "w-full flex flex-col items-center gap-2 bg-sky-100 text-white py-4 rounded-lg hover:bg-sky-200 transition-all duration-300",
          onClick: () => navigate("/ai-diagnosis"),
        },
        [
          React.createElement("img", {
            key: "img",
            src: "/illustrations/diagnosis.png",
            alt: "尾气诊断",
            className: "w-[80px]",
          }),
          React.createElement(
            "span",
            { key: "text", className: "text-sm font-medium text-black" },
            "尾气诊断"
          ),
        ]
      ),
      React.createElement(
        "button",
        {
          key: "logout",
          className:
            "w-full bg-sky-500 text-white py-3 rounded-lg hover:bg-sky-600 transition-all duration-300",
          onClick: handleLogout,
        },
        "退出登录"
      ),
    ]
  );

  // 企业管理tab内容
  const enterpriseTabContent = React.createElement(
    "div",
    { className: "flex flex-col gap-6" },
    [
      React.createElement(
        "button",
        {
          key: "maintenance",
          className:
            "w-full flex flex-col items-center gap-2 bg-sky-100 text-white py-4 rounded-lg hover:bg-sky-200 transition-all duration-300",
          onClick: () => navigate("/maintenance-register"),
        },
        [
          React.createElement("img", {
            key: "img",
            src: "/illustrations/maintenance.png",
            alt: "维修登记",
            className: "w-[80px]",
          }),
          React.createElement(
            "span",
            { key: "text", className: "text-sm font-medium text-black" },
            "维修登记"
          ),
        ]
      ),
      React.createElement(
        "button",
        {
          key: "inspection",
          className:
            "w-full flex flex-col items-center gap-2 bg-sky-100 text-white py-4 rounded-lg hover:bg-sky-200 transition-all duration-300",
          onClick: () => navigate("/inspection-list"),
        },
        [
          React.createElement("img", {
            key: "img",
            src: "/illustrations/inspection.png",
            alt: "尾气检测",
            className: "w-[80px]",
          }),
          React.createElement(
            "span",
            { key: "text", className: "text-sm font-medium text-black" },
            "尾气检测"
          ),
        ]
      ),
      React.createElement(
        "button",
        {
          key: "diagnosis",
          className:
            "w-full flex flex-col items-center gap-2 bg-sky-100 text-white py-4 rounded-lg hover:bg-sky-200 transition-all duration-300",
          onClick: () => navigate("/ai-diagnosis"),
        },
        [
          React.createElement("img", {
            key: "img",
            src: "/illustrations/diagnosis.png",
            alt: "尾气诊断",
            className: "w-[80px]",
          }),
          React.createElement(
            "span",
            { key: "text", className: "text-sm font-medium text-black" },
            "尾气诊断"
          ),
        ]
      ),
      React.createElement(
        "button",
        {
          key: "logout",
          className:
            "w-full bg-sky-500 text-white py-3 rounded-lg hover:bg-sky-600 transition-all duration-300",
          onClick: handleLogout,
        },
        "退出登录"
      ),
    ]
  );

  // 主体内容卡片
  const card = React.createElement(
    "div",
    {
      className:
        "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white shadow-md rounded-lg p-10 w-[380px]",
    },
    [
      React.createElement(
        "h2",
        {
          key: "title",
          className: "text-center text-3xl font-bold text-gray-900 mb-8",
        },
        "用户主页"
      ),
      tabButtons,
      activeTab === "personal" ? personalTabContent : enterpriseTabContent,
    ]
  );

  // 顶部渐变背景
  const topBg = React.createElement("div", {
    className: "bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full",
  });

  // 页面整体
  return React.createElement(
    "div",
    { className: "flex flex-col h-screen bg-gray-50" },
    [topBg, card]
  );
};

export default UserHomePage;
