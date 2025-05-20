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

  const handleSubmit = async () => {
    try {
      const response = await fetch("http://localhost:8888/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          highSpeedInputs: highInputs,
          lowSpeedInputs: lowInputs,
        }),
      });
      const data = await response.json();

      // ✅ 使用 aiExplanation 优先展示模型的诊断说明
      if (data.aiExplanation) {
        setResult(data.aiExplanation.replace(/\*/g, "")); // ✅ 只去掉 *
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
    <div className="min-h-screen flex bg-neutral-900 text-neutral-100">
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <header className="text-center mb-10">
          <h1 className="text-3xl font-semibold">你好，我是AI车检专家。</h1>
          <p className="text-neutral-400">
            请输入车辆尾气检测数据，AI将为你诊断结果。
          </p>
        </header>
        <div className="w-full max-w-2xl space-y-6">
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
              className="bg-neutral-800 rounded-lg p-6 shadow"
            >
              <h2 className="text-xl font-semibold mb-2">{section.title}</h2>
              <p className="text-neutral-400 text-sm mb-4">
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
                    className="bg-neutral-700 text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-neutral-500"
                  />
                ))}
              </div>
            </section>
          ))}
          <button
            onClick={handleSubmit}
            className="w-full bg-neutral-600 hover:bg-neutral-500 text-white py-3 rounded-xl shadow"
          >
            发送
          </button>
          <div
            className={`bg-neutral-800 rounded-xl p-4 ${
              result ? "text-neutral-100" : "text-neutral-500"
            }`}
          >
            <pre className="whitespace-pre-wrap text-lg font-medium">
              🧠 AI 诊断结果：{result || "——"}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
