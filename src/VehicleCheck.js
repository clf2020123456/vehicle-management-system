import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import apiBase from "./env/apiBase";

const AiDiagnosis = () => {
  const [pdfList, setPdfList] = useState([]);

  // 输入框的临时状态
  const [usernameInput, setUsernameInput] = useState("");
  const [plateInput, setPlateInput] = useState("");
  const [locationInput, setLocationInput] = useState("");

  // 用于过滤的状态，点击查询按钮时更新
  const [usernameFilter, setUsernameFilter] = useState("");
  const [plateFilter, setPlateFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const fetchPdfList = async () => {
    try {
      const response = await apiBase.get(
        "/api/ai-chat-diagnosis-pdfs-with-location"
      );
      if (response.data.success) {
        setPdfList(response.data.data);
      }
    } catch (error) {
      console.error("获取AI诊断PDF列表失败:", error);
    }
  };

  // 新增函数：格式化车辆所在地
  const formatLocation = (pdf) => {
    const { province, city, district } = pdf;
    if (province || city || district) {
      return [province, city, district].filter(Boolean).join(" ");
    }
    return "-";
  };

  // 过滤pdfList
  const filteredPdfList = pdfList.filter((pdf) => {
    const usernameMatch = pdf.userId
      ? pdf.userId.toLowerCase().includes(usernameFilter.toLowerCase())
      : false;
    const plateMatch = pdf.plate
      ? pdf.plate.toLowerCase().includes(plateFilter.toLowerCase())
      : false;
    const locationStr = formatLocation(pdf);
    const locationMatch = locationStr
      ? locationStr.toLowerCase().includes(locationFilter.toLowerCase())
      : false;

    return (
      (!usernameFilter || usernameMatch) &&
      (!plateFilter || plateMatch) &&
      (!locationFilter || locationMatch)
    );
  });

  // 新增函数：导出Excel
  // 其他部分完全保留，只修改了两处：表格中添加一列、导出中添加一列

  // ✅ 替换你的导出函数 exportToExcel 为以下版本：
  const exportToExcel = () => {
    if (filteredPdfList.length === 0) {
      alert("没有数据可导出");
      return;
    }
    const data = filteredPdfList.map((pdf, index) => ({
      序号: index + 1,
      用户名: pdf.userId || "-",
      车牌号: pdf.plate || "-",
      车辆所在地: formatLocation(pdf),
      燃油类型: pdf.energyType || "-", // ✅ 新增字段
      文件名: pdf.filename || "-",
      创建时间: new Date(pdf.createdAt).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "车辆查询列表");
    XLSX.writeFile(workbook, "车辆查询列表.xlsx");
  };

  useEffect(() => {
    fetchPdfList();
  }, []);

  return React.createElement(
    "div",
    { className: "flex flex-col h-screen bg-[#080532] text-white" },
    [
      React.createElement("div", {
        key: "topbg",
        className:
          "bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full",
      }),
      React.createElement(
        "div",
        {
          key: "center",
          className:
            "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2",
        },
        React.createElement(
          "div",
          { className: "p-6 flex flex-col max-h-[80vh] bg-transparent" },
          [
            React.createElement(
              "div",
              {
                key: "header",
                className: "flex items-center justify-center mb-4",
              },
              [
                React.createElement(
                  "h1",
                  {
                    key: "title",
                    className: "text-xl font-bold flex-shrink-0 text-white",
                  },
                  "车辆查询"
                ),
              ]
            ),
            React.createElement(
              "div",
              {
                className: "mb-4 flex justify-between flex-shrink-0 space-x-4",
              },
              [
                React.createElement("div", { key: "usernameInput" }, [
                  React.createElement("input", {
                    key: "input",
                    type: "text",
                    placeholder: "用户名",
                    value: usernameInput,
                    onChange: (e) => setUsernameInput(e.target.value),
                    className:
                      "border border-[#4c4cff] rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-[#4c4cff] transition duration-200 bg-transparent text-white",
                  }),
                ]),
                React.createElement("div", { key: "plateInput" }, [
                  React.createElement("input", {
                    key: "input",
                    type: "text",
                    placeholder: "车牌号",
                    value: plateInput,
                    onChange: (e) => setPlateInput(e.target.value),
                    className:
                      "border border-[#4c4cff] rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-[#4c4cff] transition duration-200 bg-transparent text-white",
                  }),
                ]),
                React.createElement("div", { key: "locationInput" }, [
                  React.createElement("input", {
                    key: "input",
                    type: "text",
                    placeholder: "车辆所在地",
                    value: locationInput,
                    onChange: (e) => setLocationInput(e.target.value),
                    className:
                      "border border-[#4c4cff] rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-[#4c4cff] transition duration-200 bg-transparent text-white",
                  }),
                ]),
                React.createElement(
                  "button",
                  {
                    key: "searchBtn",
                    onClick: () => {
                      setUsernameFilter(usernameInput);
                      setPlateFilter(plateInput);
                      setLocationFilter(locationInput);
                    },
                    className:
                      "bg-gradient-to-r from-[#4c4cff] to-[#4c4cff] text-white px-4 py-2 rounded hover:brightness-110",
                  },
                  "查询"
                ),
                React.createElement(
                  "button",
                  {
                    key: "refreshBtn",
                    onClick: fetchPdfList,
                    className:
                      "bg-gradient-to-r from-[#6b7280] to-[#6b7280] text-white px-4 py-2 rounded hover:brightness-110",
                  },
                  "刷新"
                ),
              ]
            ),
            React.createElement(
              "div",
              {
                className:
                  "shadow rounded p-4 overflow-x-auto overflow-y-auto flex-grow",
              },
              [
                React.createElement(
                  "table",
                  { className: "w-full text-sm text-left text-white" },
                  [
                    React.createElement(
                      "thead",
                      {},
                      React.createElement(
                        "tr",
                        { className: "bg-[#4c4cff] font-semibold" },
                        [
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "序号"
                          ),
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "用户名"
                          ),
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "车牌号"
                          ),
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "车辆所在地"
                          ),
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "燃油类型"
                          ), // ✅ 新增列
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "文件名"
                          ),
                          React.createElement(
                            "th",
                            { className: "p-2" },
                            "创建时间"
                          ),
                        ]
                      )
                    ),
                    React.createElement(
                      "tbody",
                      {},
                      filteredPdfList.length === 0
                        ? React.createElement(
                            "tr",
                            {},
                            React.createElement(
                              "td",
                              {
                                colSpan: 6,
                                className: "text-center py-4 text-gray-400",
                              },
                              "暂无数据"
                            )
                          )
                        : filteredPdfList.map((pdf, index) =>
                            React.createElement(
                              "tr",
                              {
                                key: pdf._id,
                                className: "border-b border-[#4c4cff]",
                              },
                              [
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  index + 1
                                ),
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  pdf.userId || "-"
                                ),
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  pdf.plate || "-"
                                ),
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  formatLocation(pdf)
                                ),
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  pdf.energyType || "-"
                                ), // ✅ 新增列数据
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  pdf.filename
                                    ? React.createElement(
                                        "a",
                                        {
                                          href: `/generated-pdfs/${pdf.filename}`,
                                          download: pdf.filename,
                                          className:
                                            "text-[#4c4cff] hover:underline",
                                          target: "_blank",
                                          rel: "noreferrer",
                                        },
                                        pdf.filename
                                      )
                                    : "-"
                                ),
                                React.createElement(
                                  "td",
                                  { className: "p-2" },
                                  new Date(pdf.createdAt).toLocaleString()
                                ),
                              ]
                            )
                          )
                    ),
                  ]
                ),
              ]
            ),
            React.createElement(
              "div",
              {
                className:
                  "flex justify-end mt-4 text-sm text-gray-400 space-x-2 flex-shrink-0",
              },
              [
                React.createElement(
                  "button",
                  { className: "px-2 border border-[#4c4cff] rounded" },
                  "<"
                ),
                React.createElement(
                  "button",
                  {
                    className:
                      "px-3 border border-[#4c4cff] rounded bg-[#4c4cff] text-white",
                  },
                  "1"
                ),
                React.createElement(
                  "button",
                  { className: "px-2 border border-[#4c4cff] rounded" },
                  ">"
                ),
              ]
            ),
            React.createElement(
              "button",
              {
                key: "exportBtn",
                onClick: exportToExcel,
                className:
                  "w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-white py-3 rounded-lg hover:brightness-110 transition duration-300 mt-2 mb-2",
              },
              "导出"
            ),
            React.createElement(
              "button",
              {
                key: "backBtn",
                onClick: () => window.history.back(),
                className:
                  "w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 rounded-lg hover:brightness-110 transition duration-300 mt-2",
              },
              "返回"
            ),
          ]
        )
      ),
    ]
  );
};

export default AiDiagnosis;
