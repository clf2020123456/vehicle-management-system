import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserHomePage = () => {
  const [activeTab, setActiveTab] = useState("personal");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    navigate("/login");
  };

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
            "w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300",
          onClick: () => navigate("/ai-diagnosis"),
        },
        "尾气诊断"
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
            "w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300",
          onClick: () => navigate("/maintenance-register"),
        },
        "维修登记"
      ),
      React.createElement(
        "button",
        {
          key: "inspection",
          className:
            "w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300",
          onClick: () => navigate("/inspection-list"),
        },
        "尾气检测"
      ),
      React.createElement(
        "button",
        {
          key: "diagnosis",
          className:
            "w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300",
          onClick: () => navigate("/ai-diagnosis"),
        },
        "尾气诊断"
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

  // 主体内容
  return React.createElement(
    "div",
    { className: "flex flex-col items-center min-h-screen bg-gray-50" },
    React.createElement(
      "div",
      { className: "w-full max-w-md mt-20 bg-white rounded-lg shadow-md p-8" },
      [
        tabButtons,
        activeTab === "personal" ? personalTabContent : enterpriseTabContent,
      ]
    )
  );
};

export default UserHomePage;
