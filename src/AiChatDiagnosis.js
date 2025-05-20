import React, { useState } from "react";

function App() {
  const [highInputs, setHighInputs] = useState({
    CO: "",
    HC: "",
    NO: "",
    CO2: "",
    O2: "",
    λ: "",
  });
  const [lowInputs, setLowInputs] = useState({
    CO: "",
    HC: "",
    NO: "",
    CO2: "",
    O2: "",
    λ: "",
  });
  const [result, setResult] = useState("");
  const [selectedPlate, setSelectedPlate] = useState("");

  const plateOptions = [
    { label: "请选择车牌", value: "" },
    { label: "粤A12345", value: "粤A12345" },
    { label: "沪B67890", value: "沪B67890" },
    { label: "京C88888", value: "京C88888" },
    { label: "浙D00001", value: "浙D00001" },
  ];

  const descriptions = {
    CO: "一氧化碳浓度 (% v/v)",
    HC: "碳氢化合物浓度 (ppm)",
    NO: "氮氧化物浓度 (ppm)",
    CO2: "二氧化碳浓度 (% v/v)",
    O2: "氧气浓度 (% v/v)",
    λ: "空燃比（1 = 理论空燃比）",
  };

  const handleInputChange = (prefix) => (e) => {
    const { name, value } = e.target;
    if (prefix === "high")
      setHighInputs((prev) => ({ ...prev, [name]: value }));
    else setLowInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlateChange = (e) => {
    setSelectedPlate(e.target.value);
  };

  const handleSubmit = async () => {
    try {
      const response = await fetch("http://localhost:8888/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plate: selectedPlate,
          highSpeedInputs: highInputs,
          lowSpeedInputs: lowInputs,
        }),
      });
      const data = await response.json();

      if (data.aiExplanation) {
        setResult(data.aiExplanation.replace(/\*/g, ""));
      } else if (data.results?.length) {
        setResult(data.results[0].fault.replace(/^\d+\./, ""));
      } else if (data.message) {
        setResult(data.message);
      } else {
        setResult("网络信号📶不好，请换个环境再试试");
      }
    } catch (error) {
      console.error("Error:", error);
      setResult("Failed to communicate with server.");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 顶部渐变背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[32vh] w-full"></div>
      {/* 主体内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl">
        <div className="bg-white shadow-md rounded-lg p-10">
          <header className="text-center mb-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              你好，我是AI车检专家。
            </h1>
            <p className="text-gray-500">
              请输入车辆尾气检测数据，AI将为你诊断结果。
            </p>
          </header>
          {/* 车牌选择模块 */}
          <div className="mb-8 flex flex-col items-center">
            <label
              className="block text-gray-700 text-lg font-medium mb-2"
              htmlFor="plate-select"
            >
              选择车牌
            </label>
            <select
              id="plate-select"
              value={selectedPlate}
              onChange={handlePlateChange}
              className="w-60 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {plateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-6">
            {[
              {
                title: "高怠速输入",
                description:
                  "高怠速指发动机在相对较高怠速（约2000 RPM）状态下的尾气排放数据，用于检测燃烧效率。",
                inputs: highInputs,
                prefix: "high",
              },
              {
                title: "低怠速输入",
                description:
                  "低怠速指发动机在低怠速（约800 RPM）状态下的尾气排放数据，用于检测怠速运行状态下的排放表现。",
                inputs: lowInputs,
                prefix: "low",
              },
            ].map((section) => (
              <section
                key={section.prefix}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {section.title}
                </h2>
                <p className="text-gray-500 text-sm mb-4">
                  {section.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.keys(section.inputs).map((key) => (
                    <input
                      key={`${section.prefix}-${key}`}
                      name={key}
                      value={section.inputs[key]}
                      onChange={handleInputChange(section.prefix)}
                      placeholder={`${key} (${descriptions[key]})`}
                      className="bg-white border-b-2 border-gray-200 text-gray-700 px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                  ))}
                </div>
              </section>
            ))}
            <button
              onClick={handleSubmit}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300 font-semibold text-lg shadow"
            >
              发送
            </button>
            <div
              className={`bg-gray-50 border border-gray-200 rounded-lg p-4 mt-2 ${
                result ? "text-gray-900" : "text-gray-400"
              }`}
            >
              <pre className="whitespace-pre-wrap text-lg font-medium">
                🧠 AI 诊断结果：{result || "——"}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
