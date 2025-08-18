import React, { useState } from "react";
import DieselPreheatingPanel from "./DieselPreheatingPanel";
import DieselStandardCompletePanel from "./DieselStandardCompletePanel";

/**
 * 柴油车检测准备面板
 * @param {Object} props
 * @param {Function} props.resetAll
 * @param {Function} props.navigate
 * @param {Function} props.setModalStatus
 */
const DieselPreCheckPanel = ({
  resetAll,
  navigate,
  setModalStatus,
  detectionType,
}) => {
  const [step, setStep] = useState("init"); // init, preheating, standardComplete
  const [serialPort, setSerialPort] = useState(null);

  const handleBack = () => {
    setStep("init");
    setSerialPort(null);
  };

  const handleCalibrate = async () => {
    try {
      const port = await navigator.serial.requestPort();
      console.log("Selected port:", port);
      await port.open({ baudRate: 9600 });
      console.log("Serial port opened with baudRate 9600");
      // 新增：氮氧检测时发送 0x01 命令
      if (detectionType === "nox") {
        try {
          const writer = port.writable.getWriter();
          await writer.write(new Uint8Array([0x01]));
          writer.releaseLock();
          console.log("已发送 0x01 命令（氮氧检测）");

          // 监听FA开头的22字节数据并打印
          const reader = port.readable.getReader();
          let found = false;
          while (!found) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value && value.length >= 22) {
              // 查找FA开头的22字节包
              for (let i = 0; i <= value.length - 22; i++) {
                if (value[i] === 0xfa) {
                  const packet = value.slice(i, i + 22);
                  if (packet.length === 22) {
                    const hexStr = Array.from(packet)
                      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
                      .join(" ");
                    console.log("收到FA开头的22字节包：", hexStr);
                    found = true;
                    break;
                  }
                }
              }
            }
          }
          reader.releaseLock();
        } catch (err) {
          console.error("发送 0x01 命令或监听FA包失败：", err);
        }
      }
      setSerialPort(port);
      setStep("preheating");
    } catch (error) {
      console.error("Serial port selection was cancelled or failed:", error);
    }
  };

  const handlePreheatSuccess = () => {
    setStep("init");
  };

  if (step === "preheating") {
    return (
      <DieselPreheatingPanel
        onBack={handleBack}
        onCalibrate={handleCalibrate}
        serialPort={serialPort}
        onPreheatSuccess={handlePreheatSuccess}
        onStandardComplete={() => setStep("standardComplete")}
      />
    );
  }

  if (step === "standardComplete") {
    return (
      <DieselStandardCompletePanel
        serialPort={serialPort}
        setModalStatus={setModalStatus}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center p-6">
      <h3 className="text-xl font-bold mb-4 text-white">检测准备</h3>
      <div className="whitespace-pre-line text-white text-base leading-relaxed">
        一. 确得车辆处于热状态{"\n"}二. 将取样枪放置于清洁环境中
      </div>
      <div className="flex space-x-4 justify-center mt-6">
        <button
          onClick={() => {
            resetAll();
            navigate("/inspection-list");
          }}
          className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-gray-600 transition duration-300"
        >
          返回
        </button>
        <button
          onClick={handleCalibrate}
          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
        >
          校准
        </button>
      </div>
    </div>
  );
};

export default DieselPreCheckPanel;
