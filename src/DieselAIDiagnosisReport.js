import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";

const DieselAIDiagnosisReport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // 截图目标：绑定到报告容器
  const captureRef = useRef(null);
  // 新增状态管理
  const [selectedTab, setSelectedTab] = useState("before");
  const [modalStatus, setModalStatus] = useState("normal");

  // 这里假设fieldsBefore和fieldsAfter是诊断数据的两个状态快照，示例数据结构
  const fieldsBefore = {
    plate: "粤A12345",
    energy: "柴油车",
    vin: "L1234567890",
    model: "Model X",
    year: "2023",
    mileage: "15000",
  };
  const fieldsAfter = {
    plate: "粤A12345",
    energy: "柴油车",
    vin: "L1234567890",
    model: "Model X",
    year: "2023",
    mileage: "15000",
  };

  const reportData = location.state?.reportData;

  if (!reportData) {
    return (
      <div
        className="p-6 text-center text-red-400"
        style={{
          background:
            "linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(185, 28, 28, 0.3) 100%)",
          border: "1px solid rgba(239, 68, 68, 0.4)",
          boxShadow: "0 8px 25px rgba(239, 68, 68, 0.2)",
          borderRadius: "1rem",
          color: "#fca5a5",
          textShadow: "0 1px 2px rgba(0, 0, 0, 0.5)",
        }}
      >
        未提供诊断报告数据。
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 text-white rounded-2xl shadow-lg transition-transform duration-300 hover:scale-105"
        >
          返回
        </button>
      </div>
    );
  }

  const {
    obdResult,
    exhaustResult,
    highSmokeValue,
    highSmokeLimit,
    noxValue,
    noxLimit,
    aiDiagnosis,
  } = reportData;
  // 点击“生成报告单”——截图并下载
  const handleGenerateReport = async () => {
    const node = captureRef.current;
    if (!node) return;

    // 可选：暂停动画，避免动态渐变导致截图拖影
    const prevAnimation = node.style.animationPlayState;
    node.style.animationPlayState = "paused";

    // 确保截图完整尺寸
    const canvas = await html2canvas(node, {
      scale: 2, // 高清
      backgroundColor: null, // 保留透明
      useCORS: true, // 跨域图片
      logging: false,
      windowWidth: node.scrollWidth,
      windowHeight: node.scrollHeight,
    });

    node.style.animationPlayState = prevAnimation || "";

    // 用 toBlob 更省内存
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const plate =
        (selectedTab === "before" ? fieldsBefore.plate : fieldsAfter.plate) ||
        "未命名";
      a.download = `柴油车AI诊断报告_${plate}_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  };
  return (
    <>
      <div
        ref={captureRef}
        className=" mx-auto   p-8 rounded-2xl shadow-lg text-white"
        style={{
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.7) 50%, rgba(15, 23, 42, 0.9) 100%)",
          boxShadow:
            "0 25px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 40px rgba(59, 130, 246, 0.15)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(59, 130, 246, 0.3)",
        }}
      >
        <h2
          className="text-3xl font-bold mb-6 text-center"
          style={{
            background:
              "linear-gradient(135deg, #ffffff 0%, #3b82f6 25%, #8b5cf6 50%, #ec4899 75%, #ffffff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            backgroundSize: "200% 200%",
            animation: "gradientShift 3s ease-in-out infinite",
            textShadow:
              "0 0 30px rgba(59, 130, 246, 0.8), 0 0 60px rgba(59, 130, 246, 0.4)",
            letterSpacing: "1px",
          }}
        >
          柴油车AI诊断报告
        </h2>
        <div className="flex flex-col">
          <div className="flex items-center ">
            <label className="text-white font-medium">车牌号：</label>
            <div className="px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {/* 推荐直接用 fieldsBefore/fieldsAfter，确保始终有值 */}
              {selectedTab === "before"
                ? fieldsBefore.plate
                : fieldsAfter.plate}
            </div>
            <div className="ml-4 text-white font-medium">
              能源类型:{" "}
              {selectedTab === "before"
                ? fieldsBefore.energy
                : fieldsAfter.energy}
            </div>
            <div className="ml-4 text-white font-medium">
              <label className="text-white font-medium cursor-pointer">
                <input
                  type="radio"
                  name="treatmentStatus"
                  value="治理前"
                  checked={selectedTab === "before"}
                  onChange={() => setSelectedTab("before")}
                  className="mr-1"
                />
                治理前
              </label>
              <label className="text-white font-medium cursor-pointer">
                <input
                  type="radio"
                  name="treatmentStatus"
                  value="治理后"
                  checked={selectedTab === "after"}
                  onChange={() => setSelectedTab("after")}
                  className="mr-1"
                />
                治理后
              </label>
            </div>
          </div>
        </div>
        <section className="mb-8">
          <h3 className="font-semibold mb-3">OBD诊断结果</h3>
          <p className="text-blue-200">{obdResult || "无数据"}</p>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-3">尾气诊断结果</h3>
          <p className="text-blue-200">{exhaustResult || "无数据"}</p>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-3">检测值与标准限值</h3>
          <table className="w-full border border-gray-600 text-center text-blue-100">
            <thead>
              <tr className="bg-gray-700">
                <th className="border border-gray-600 px-3 py-2">检测项目</th>
                <th className="border border-gray-600 px-3 py-2">检测值</th>
                <th className="border border-gray-600 px-3 py-2">标准限值</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-600 px-3 py-2">烟度</td>
                <td className="border border-gray-600 px-3 py-2">
                  {highSmokeValue ?? "--"}
                </td>
                <td className="border border-gray-600 px-3 py-2">
                  {highSmokeLimit ?? "<=0.8"}
                </td>
              </tr>
              <tr>
                <td className="border border-gray-600 px-3 py-2">
                  NOx 氮氧化物
                </td>
                <td className="border border-gray-600 px-3 py-2">
                  {noxValue ?? "--"}
                </td>
                <td className="border border-gray-600 px-3 py-2">
                  {noxLimit ?? "<=1200"}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="mb-8">
          <h3 className="font-semibold mb-3">AI诊断结果</h3>
          <p className="text-blue-200">{aiDiagnosis || "无诊断结果"}</p>
        </section>
      </div>
      <div className="text-center flex justify-center space-x-4 mt-10">
        <button
          onClick={handleGenerateReport}
          className="px-8 py-3 bg-gradient-to-r from-green-500 via-green-600 to-green-500 text-white rounded-2xl shadow-lg transition-transform duration-300 hover:scale-105"
        >
          生成报告单
        </button>
        <button
          onClick={() => navigate(-1)}
          className="px-8 py-3 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 text-white rounded-2xl shadow-lg transition-transform duration-300 hover:scale-105"
        >
          返回
        </button>
      </div>
    </>
  );
};

export default DieselAIDiagnosisReport;
