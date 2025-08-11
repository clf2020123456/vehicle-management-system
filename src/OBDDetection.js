import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
export default function OBDForm() {
  const navigate = useNavigate();
  const captureRef = useRef(null); // 点击保存时截图并下载
  const handleSave = async () => {
    if (captureRef.current) {
      const canvas = await html2canvas(captureRef.current, {
        scale: 2, // 提高清晰度
        backgroundColor: null, // 保留透明背景
        useCORS: true, // 允许跨域图片
      });

      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `OBD检测表单_${Date.now()}.png`;
      link.click();
    }
  };
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-8 py-6"
      style={{
        background: `
          linear-gradient(135deg,
            rgba(20, 25, 35, 0.95) 0%,
            rgba(35, 40, 55, 0.9) 25%,
            rgba(45, 50, 65, 0.85) 50%,
            rgba(35, 40, 55, 0.9) 75%,
            rgba(20, 25, 35, 0.95) 100%)
        `,
      }}
    >
      <h2
        className="text-3xl font-bold mb-8 text-center"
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
        OBD检测表单
      </h2>
      <div
        ref={captureRef}
        className="w-full max-w-6xl p-8 rounded-2xl"
        style={{
          background: `
            linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.6) 50%, rgba(15, 23, 42, 0.8) 100%)
          `,
          boxShadow: `
            0 25px 50px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            0 0 0 1px rgba(59, 130, 246, 0.3),
            0 0 40px rgba(59, 130, 246, 0.15)
          `,
          backdropFilter: "blur(25px)",
          border: "1px solid rgba(59, 130, 246, 0.2)",
        }}
      >
        <div className="grid grid-cols-2 gap-6">
          {/* 左侧 - 汽油车 */}
          <div
            className="rounded-2xl p-4"
            style={{
              background: `
                linear-gradient(135deg,
                  rgba(30, 35, 45, 0.9) 0%,
                  rgba(45, 50, 65, 0.85) 25%,
                  rgba(55, 60, 75, 0.8) 50%,
                  rgba(45, 50, 65, 0.85) 75%,
                  rgba(30, 35, 45, 0.9) 100%)
              `,
              border: "1px solid rgba(59, 130, 246, 0.3)",
              boxShadow: `
                0 15px 35px rgba(0, 0, 0, 0.5),
                inset 0 2px 0 rgba(255, 255, 255, 0.03),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 0 1px rgba(100, 116, 139, 0.25)
              `,
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="mb-4 text-white font-semibold">
              1、选择车型：汽油车
            </div>
            <div className="mb-4 text-white font-semibold">2、数据采集：</div>
            <table className="w-full border-collapse text-sm text-white">
              <tbody>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    燃烧平均车速
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    车辆VIN
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    通信协议
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    OBD类型
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    发动机控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    发动机控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    后处理控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    后处理控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    其他控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    其他控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    OBD故障信息
                  </td>
                </tr>
                <tr>
                  <td className="bg-gray-800 p-2 rounded-l-md">故障码信息</td>
                  <td className="bg-gray-800 p-2 rounded-r-md">PXXXX</td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    MIL灯亮后行驶里程(KM)
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    诊断就绪状态及项目
                  </td>
                </tr>
                {[
                  "催化器",
                  "氧传感器",
                  "氧传感器加热器",
                  "废气再循环(EGR)",
                ].map((item, idx) => (
                  <tr key={idx}>
                    <td className="bg-blue-700 bg-opacity-70 p-2 rounded-l-md">
                      {item}
                    </td>
                    <td className="bg-gray-800 p-2 rounded-r-md"></td>
                  </tr>
                ))}
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    实时数据流
                  </td>
                </tr>
                {[
                  ["节气门绝对开度", "%"],
                  ["进气空气流量", "λ"],
                  ["车速", "km/h"],
                  ["发动机转速", "r/min"],
                  ["冷却液温度", "℃"],
                  ["计算负荷值", "%"],
                  ["短期燃油修正", "mV/mA"],
                  ["喷油量", "g/s"],
                  ["进气压力", "kPa"],
                ].map(([name, unit], idx) => (
                  <tr key={idx}>
                    <td className="bg-blue-700 bg-opacity-70 p-2 rounded-l-md">
                      {name}
                    </td>
                    <td className="bg-gray-800 p-2 rounded-r-md">{unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex items-center space-x-6 text-white font-semibold">
              <span>检测结果：</span>
              <label className="flex items-center space-x-1">
                <input type="checkbox" className="accent-blue-500" />{" "}
                <span>合格</span>
              </label>
              <label className="flex items-center space-x-1">
                <input type="checkbox" className="accent-blue-500" />{" "}
                <span>不合格</span>
              </label>
            </div>
          </div>

          {/* 右侧 - 柴油车 */}
          <div
            className="rounded-2xl p-4"
            style={{
              background: `
                linear-gradient(135deg,
                  rgba(30, 35, 45, 0.9) 0%,
                  rgba(45, 50, 65, 0.85) 25%,
                  rgba(55, 60, 75, 0.8) 50%,
                  rgba(45, 50, 65, 0.85) 75%,
                  rgba(30, 35, 45, 0.9) 100%)
              `,
              border: "1px solid rgba(59, 130, 246, 0.3)",
              boxShadow: `
                0 15px 35px rgba(0, 0, 0, 0.5),
                inset 0 2px 0 rgba(255, 255, 255, 0.03),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 0 1px rgba(100, 116, 139, 0.25)
              `,
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="mb-4 text-white font-semibold">柴油车：</div>
            <table className="w-full border-collapse text-sm text-white">
              <tbody>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    车型
                  </td>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-r-md">
                    柴油 检测时间
                  </td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    模块序列号
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    车辆VIN
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    通信协议
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-green-700 bg-opacity-70 p-2 rounded-l-md">
                    OBD类型
                  </td>
                  <td className="bg-gray-800 p-2 rounded-r-md"></td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    发动机控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    发动机控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    后处理控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    后处理控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    其他控制单元CALID（如适用）
                  </td>
                  <td className="bg-blue-700 bg-opacity-70 p-2">
                    其他控制单元CVN（如适用）
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    OBD故障信息
                  </td>
                </tr>
                <tr>
                  <td className="bg-gray-800 p-2 rounded-l-md">故障码信息</td>
                  <td className="bg-gray-800 p-2 rounded-r-md">PXXXX</td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    MIL灯亮后行驶里程(KM)
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    诊断就绪未完成项目 / 完成状态
                  </td>
                </tr>
                {["DOC", "POC", "DPF", "EGR", "SCR"].map((item, idx) => (
                  <tr key={idx}>
                    <td className="bg-blue-700 bg-opacity-70 p-2 rounded-l-md">
                      {item}
                    </td>
                    <td className="bg-gray-800 p-2 rounded-r-md"></td>
                  </tr>
                ))}
                <tr>
                  <td
                    colSpan={2}
                    className="bg-green-700 bg-opacity-70 p-2 rounded-md"
                  >
                    实时数据流
                  </td>
                </tr>
                {[
                  ["油门开度", "%"],
                  ["过量空气系数", "λ"],
                  ["车速", "km/h"],
                  ["发动机转速", "r/min"],
                  ["冷却液温度", "℃"],
                  ["进气量", "g/s"],
                  ["增压压力", "kPa"],
                  ["尾油温", "L/100km"],
                  ["氮氧传感器浓度", "ppm"],
                  ["尿素喷射量", "L/H"],
                  ["排气温度", "℃"],
                  ["颗粒捕集器压差", "kPa"],
                  ["EGR开度", "%"],
                  ["燃油喷射压力", "Bar"],
                ].map(([name, unit], idx) => (
                  <tr key={idx}>
                    <td className="bg-blue-700 bg-opacity-70 p-2 rounded-l-md">
                      {name}
                    </td>
                    <td className="bg-gray-800 p-2 rounded-r-md">{unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex items-center space-x-6 text-white font-semibold">
              <span>检测结果：</span>
              <label className="flex items-center space-x-1">
                <input type="checkbox" className="accent-blue-500" />{" "}
                <span>合格</span>
              </label>
              <label className="flex items-center space-x-1">
                <input type="checkbox" className="accent-blue-500" />{" "}
                <span>不合格</span>
              </label>
            </div>
          </div>
        </div>
      </div>
      {/* 底部按钮 */}
      <div className="flex justify-center mt-8 space-x-8">
        <button
          className="w-32 py-3 rounded-2xl font-bold text-lg text-white transition-all duration-400 relative overflow-hidden group"
          style={{
            background: `
                linear-gradient(135deg,
                  rgba(59, 130, 246, 0.95) 0%,
                  rgba(37, 99, 235, 1) 25%,
                  rgba(29, 78, 216, 1) 50%,
                  rgba(37, 99, 235, 1) 75%,
                  rgba(59, 130, 246, 0.95) 100%)
              `,
            boxShadow: `
                0 15px 40px rgba(59, 130, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(59, 130, 246, 0.3)
              `,
            textShadow:
              "0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)",
            letterSpacing: "1px",
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "translateY(-2px) scale(1.02)";
            e.target.style.boxShadow = `
                0 20px 50px rgba(59, 130, 246, 0.6),
                0 0 60px rgba(59, 130, 246, 0.4),
                0 0 0 1px rgba(59, 130, 246, 0.5)
              `;
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "translateY(0) scale(1)";
            e.target.style.boxShadow = `
                0 15px 40px rgba(59, 130, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(59, 130, 246, 0.3)
              `;
          }}
          onClick={() => navigate("/inspection-list")}
        >
          返回
        </button>
        <button
          className="w-32 py-3 rounded-2xl font-bold text-lg text-white transition-all duration-400 relative overflow-hidden group"
          style={{
            background: `
                linear-gradient(135deg,
                  rgba(59, 130, 246, 0.95) 0%,
                  rgba(37, 99, 235, 1) 25%,
                  rgba(29, 78, 216, 1) 50%,
                  rgba(37, 99, 235, 1) 75%,
                  rgba(59, 130, 246, 0.95) 100%)
              `,
            boxShadow: `
                0 15px 40px rgba(59, 130, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(59, 130, 246, 0.3)
              `,
            textShadow:
              "0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)",
            letterSpacing: "1px",
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "translateY(-2px) scale(1.02)";
            e.target.style.boxShadow = `
                0 20px 50px rgba(59, 130, 246, 0.6),
                0 0 60px rgba(59, 130, 246, 0.4),
                0 0 0 1px rgba(59, 130, 246, 0.5)
              `;
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "translateY(0) scale(1)";
            e.target.style.boxShadow = `
                0 15px 40px rgba(59, 130, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(59, 130, 246, 0.3)
              `;
          }}
          onClick={handleSave}
        >
          保存
        </button>
      </div>
      {/* 添加CSS动画样式 */}
      <style jsx>{`
        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
      `}</style>
    </div>
  );
}
