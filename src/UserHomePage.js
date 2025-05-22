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
        "div",
        {
          key: "grid",
          className: "grid grid-cols-2 gap-6",
        },
        [
          React.createElement(
            "button",
            {
              key: "diagnosis",
              className:
                "flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full",
              onClick: () => navigate("/ai-diagnosis"),
            },
            [
              React.createElement("img", {
                key: "img",
                src: "/illustrations/diagnosis.png",
                alt: "尾气AI诊断",
                className: "w-16 h-16 object-contain rounded-md",
              }),
              React.createElement(
                "span",
                {
                  key: "text",
                  className:
                    "text-base font-medium text-black whitespace-nowrap",
                },
                "尾气AI诊断"
              ),
            ]
          ),
        ]
      ),
      React.createElement(
        "button",
        {
          key: "logout",
          className:
            "w-full bg-sky-500 text-white py-3 rounded-lg hover:bg-sky-600 transition-all duration-300 mt-2",
          onClick: handleLogout,
        },
        "退出登录"
      ),
    ]
  );

  // 企业管理tab内容
  const role = localStorage.getItem("role") || "user";

  const enterpriseTabContent = React.createElement(
    "div",
    { className: "flex flex-col gap-6" },
    [
      React.createElement(
        "div",
        {
          key: "grid",
          className: "grid grid-cols-2 gap-6",
        },
        [
          React.createElement(
            "button",
            {
              key: "repair-level-register",
              className:
                "flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full",
              onClick: () => navigate("/repair-level-register"),
            },
            [
              React.createElement("img", {
                key: "img",
                src: "/illustrations/maintenance.png",
                alt: "维修登记",
                className: "w-16 h-16 object-contain rounded-md",
              }),
              React.createElement(
                "span",
                {
                  key: "text",
                  className:
                    "text-base font-medium text-black whitespace-nowrap",
                },
                "维修登记"
              ),
            ]
          ),
          React.createElement(
            "button",
            {
              key: "inspection",
              className:
                "flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full",
              onClick: () => navigate("/inspection-list"),
            },
            [
              React.createElement("img", {
                key: "img",
                src: "/illustrations/inspection.png",
                alt: "尾气检测",
                className: "w-16 h-16 object-contain rounded-md",
              }),
              React.createElement(
                "span",
                {
                  key: "text",
                  className:
                    "text-base font-medium text-black whitespace-nowrap",
                },
                "尾气检测"
              ),
            ]
          ),
          React.createElement(
            "button",
            {
              key: "diagnosis",
              className:
                "flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full",
              onClick: () => navigate("/ai-diagnosis"),
            },
            [
              React.createElement("img", {
                key: "img",
                src: "/illustrations/diagnosis.png",
                alt: "尾气AI诊断",
                className: "w-16 h-16 object-contain rounded-md",
              }),
              React.createElement(
                "span",
                {
                  key: "text",
                  className:
                    "text-base font-medium text-black whitespace-nowrap",
                },
                "尾气AI诊断"
              ),
            ]
          ),
          role === "superadmin"
            ? React.createElement(
                "button",
                {
                  key: "super-admin",
                  className:
                    "flex items-center gap-3 bg-sky-100 text-white py-4 px-2 rounded-xl hover:bg-sky-200 transition-all duration-300 shadow w-full",
                  onClick: () => navigate("/inspection"),
                },
                [
                  React.createElement("img", {
                    key: "img",
                    src: "/illustrations/center.png",
                    alt: "超级管理中心",
                    className: "w-16 h-16 object-contain rounded-md",
                  }),
                  React.createElement(
                    "span",
                    {
                      key: "text",
                      className:
                        "text-base font-medium text-black whitespace-nowrap",
                    },
                    "超级管理中心"
                  ),
                ]
              )
            : null,
        ]
      ),
      React.createElement(
        "button",
        {
          key: "logout",
          className:
            "w-full bg-sky-500 text-white py-3 rounded-lg hover:bg-sky-600 transition-all duration-300 mt-2",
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
        "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white shadow-lg rounded-2xl p-12 w-[420px] max-w-full",
    },
    [
      React.createElement(
        "h2",
        {
          key: "title",
          className: "text-center text-2xl font-bold text-gray-900 mb-8",
        },
        "AI汽车尾气检测诊断服务系统"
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
