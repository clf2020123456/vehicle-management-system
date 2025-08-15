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
  serialPort,
  setSerialPort,
}) => {
  const [step, setStep] = useState("init"); // init, preheating, standardComplete
  const handleBack = () => {
    setStep("init");
    setSerialPort(null);
  };

  const handleCalibrate = async () => {
    try {
      // 如果已有串口且已打开，直接复用
      if (serialPort && serialPort.readable && serialPort.writable) {
        console.log("串口已打开，直接复用:", serialPort);
        setStep("preheating");
        return;
      }
      const port = await navigator.serial.requestPort();
      console.log("Selected port:", port);
      await port.open({ baudRate: 9600 });
      console.log("Serial port opened with baudRate 9600");
      setSerialPort(port); // 这里调用的是 props.setSerialPort
      setStep("preheating");
    } catch (error) {
      console.error("Serial port selection was cancelled或打开失败:", error);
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
