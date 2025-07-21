import React, { useState, useEffect } from "react";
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

  useEffect(() => {
    fetchPdfList();
  }, []);

  return (
    <div className="p-6 flex flex-col max-h-[80vh]">
      <h1 className="text-xl font-bold mb-4 flex-shrink-0 text-[black] ">
        AI诊断结果
      </h1>

      <div className="mb-4 flex justify-between flex-shrink-0 space-x-4">
        <div>
          <input
            type="text"
            placeholder="用户名"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-200"
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="车牌号"
            value={plateInput}
            onChange={(e) => setPlateInput(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-200"
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="车辆所在地"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-48 focus:outline-none focus:ring-2 focus:ring-blue-400 transition duration-200"
          />
        </div>
        <button
          onClick={() => {
            setUsernameFilter(usernameInput);
            setPlateFilter(plateInput);
            setLocationFilter(locationInput);
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          查询
        </button>
        <button
          onClick={fetchPdfList}
          className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
        >
          刷新
        </button>
      </div>

      <div className="bg-white shadow rounded p-4 overflow-x-auto overflow-y-auto flex-grow">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">序号</th>
              <th className="p-2">用户名</th>
              <th className="p-2">车牌号</th>
              <th className="p-2">车辆所在地</th>
              <th className="p-2">文件名</th>
              <th className="p-2">创建时间</th>
            </tr>
          </thead>
          <tbody>
            {filteredPdfList.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-gray-500">
                  暂无数据
                </td>
              </tr>
            ) : (
              filteredPdfList.map((pdf, index) => (
                <tr key={pdf._id} className="border-b">
                  <td className="p-2">{index + 1}</td>
                  <td className="p-2">{pdf.userId || "-"}</td>
                  <td className="p-2">{pdf.plate || "-"}</td>
                  <td className="p-2">{formatLocation(pdf)}</td>
                  <td className="p-2">
                    {pdf.filename ? (
                      <a
                        href={`/generated-pdfs/${pdf.filename}`}
                        download={pdf.filename}
                        className="text-blue-600 hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {pdf.filename}
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="p-2">
                    {new Date(pdf.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 分页静态模拟 */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2 flex-shrink-0">
        <button className="px-2 border rounded">{"<"}</button>
        <button className="px-3 border rounded bg-blue-100 text-blue-600">
          1
        </button>
        <button className="px-2 border rounded">{">"}</button>
      </div>
    </div>
  );
};

export default AiDiagnosis;
