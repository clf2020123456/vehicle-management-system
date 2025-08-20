/**
 * 柴油检测准备页面组件（DieselDetectionPreparationPanel）
 * 主要功能：
 * - 作为柴油车检测准备的面板组件，管理检测准备的步骤状态
 * - 提供校准功能，向串口发送命令并监听设备反馈
 * - 根据检测类型（如氮氧检测）发送特定命令并处理响应数据
 * - 控制检测准备流程的步骤切换（init, preheating, standardComplete）
 *
 * 主要函数说明：
 * - handleBack: 返回初始步骤，重置步骤状态
 * - handleCalibrate: 异步执行校准操作，发送命令并监听串口数据包
 * - handlePreheatSuccess: 处理预热成功，重置步骤状态
 */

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

const DieselDetectionPreparationPanel = ({
  resetAll,
  navigate,
  setModalStatus,
  detectionType,
  serialPort, // 新增：由父组件传入
}) => {
  // 组件内部状态，表示当前检测准备步骤，可能值：init（初始）、preheating（预热中）、standardComplete（标准完成）
  const [step, setStep] = useState("init");

  // handleBack 函数：处理返回操作，将步骤重置为初始状态，不重置串口对象
  const handleBack = () => {
    setStep("init");
    // 不再重置serialPort
  };

  // handleCalibrate 函数：异步执行校准操作
  // 1. 如果串口已打开且检测类型为氮氧检测，发送 0x01 命令启动校准
  // 2. 监听串口返回的以 FA 开头的 22 字节数据包，并打印日志
  // 3. 捕获并打印发送或监听过程中的异常
  // 4. 校准完成后，将步骤状态切换为 preheating（预热中）
  const handleCalibrate = async () => {
    try {
      if (serialPort && detectionType === "nox") {
        try {
          const writer = serialPort.writable.getWriter();
          await writer.write(new Uint8Array([0x01]));
          writer.releaseLock();
          console.log("已发送 0x01 命令（氮氧检测）");

          // 监听串口数据，查找以 FA 开头的 22 字节包
          const reader = serialPort.readable.getReader();
          let found = false;
          while (!found) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value && value.length >= 22) {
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
      setStep("preheating");
    } catch (error) {
      console.error("handleCalibrate执行失败:", error);
    }
  };

  // handlePreheatSuccess 函数：处理预热成功事件，重置步骤状态为初始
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

export default DieselDetectionPreparationPanel;
