// 检测准备页面
import React, { useState, useEffect } from "react";
import DieselPreheatingPanel from "./DieselPreheatingPanel";
import DieselStandardCompletePanel from "./DieselStandardCompletePanel";
import DieselPreCheckPanelModal from "./DieselPreCheckPanelModal";
import HandleCalibrate from "./handleCalibrate";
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
  step,
  setStep,
}) => {
  const [detectionType, setDetectionType] = useState("smoke");
  const [serialPort, setSerialPort] = useState(null);
  const [otherCommandHex, setOtherCommandHex] = useState(null);

  // 打印串口缓存的值
  useEffect(() => {
    console.log("DieselPreCheckPanel 读取到的串口值:", window.serialPortValue);
  }, [step]);

  // 监听串口数据并以16进制打印
  useEffect(() => {
    let reader;
    let cancelled = false;
    // 增加串口数据缓存buffer
    let buffer = [];
    async function listenSerial() {
      const port = window.serialPortValue?.port;
      if (!port || !port.readable) return;
      reader = port.readable.getReader();
      try {
        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) {
            const hexStr = Array.from(value)
              .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
              .join(" ");
            console.log("串口收到数据:", hexStr);

            // 拼接到buffer
            buffer = buffer.concat(Array.from(value));
            // 只保留最近20字节，防止无限增长
            if (buffer.length > 20) buffer = buffer.slice(-20);

            // 检查buffer中是否包含A1 00 5F
            let isA1005F = false;
            for (let i = 0; i <= buffer.length - 3; i++) {
              if (
                buffer[i] === 0xa1 &&
                buffer[i + 1] === 0x00 &&
                buffer[i + 2] === 0x5f
              ) {
                isA1005F = true;
                break;
              }
            }
            if (isA1005F) {
              setStep("preheating");
              // 匹配到后清空buffer，防止重复触发
              buffer = [];
            } else {
              setStep("prepare");
            }

            // 用buffer查找A9开头的8字节包并解析K值
            for (let i = 0; i <= buffer.length - 8; i++) {
              if (buffer[i] === 0xa9) {
                // 取第4、5位字节（下标i+3和i+4），拼成16位无符号整数
                const kRaw = (buffer[i + 3] << 8) | buffer[i + 4];
                const kValue = kRaw * 0.01;
                console.log("K值（十进制）:", kValue);
                if (kValue < 0.3) {
                  //    setStep("dataError");
                  setStep("blow3Times");
                } else {
                  setStep("blow3Times");
                }
                // 匹配到后清空buffer，防止重复触发
                buffer = [];
                break;
              }
            }
          }
        }
      } catch (err) {
        console.log("串口监听出错:", err);
      } finally {
        // 只在未被取消时释放锁，避免重复释放
        if (reader && !cancelled) {
          try {
            reader.releaseLock();
          } catch (e) {
            console.log("释放串口reader出错:", e);
          }
        }
      }
    }
    // 只有在step为"prepare"、"preheating"、"blow3Times"、"dataError"时才监听串口
    if (
      step === "prepare" ||
      step === "preheating" ||
      step === "blow3Times" ||
      step === "dataError"
    ) {
      listenSerial();
    }
    return () => {
      cancelled = true;
      // 只在reader存在时尝试释放，且加try-catch防止重复释放报错
      if (reader) {
        try {
          reader.releaseLock();
        } catch (e) {
          console.log("清理串口reader出错:", e);
        }
      }
    };
  }, [window.serialPortValue?.port, step]);

  const handleBack = () => {
    if (navigate) {
      navigate("/inspection-list");
    } else {
      setStep("select");
      setSerialPort(null);
      setOtherCommandHex(null);
    }
  };

  /**
   * 通过Web Serial API连接串口设备，进行校准操作。
   * 如果检测类型为氮氧检测（nox），发送特定命令0x01并监听特定格式的数据包。
   * 成功后进入预热步骤。
   */

  // 校准按钮已由HandleCalibrate组件替代

  const handlePreheatSuccess = () => {
    setStep("init");
  };

  if (step === "preheating") {
    return (
      <DieselPreheatingPanel
        onBack={handleBack}
        serialPort={serialPort}
        onPreheatSuccess={handlePreheatSuccess}
        onStandardComplete={() => setStep("standardComplete")}
        setStep={setStep}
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

  if (step === "otherCommand") {
    return (
      <DieselPreCheckPanelModal
        resetAll={resetAll}
        navigate={navigate}
        setModalStatus={setModalStatus}
        detectionType={detectionType}
      />
    );
  }

  // 数据异常界面
  if (step === "dataError") {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 bg-blue-900 rounded-xl border border-blue-400">
        <h3 className="text-3xl font-bold mb-6 text-white">数据异常</h3>
        <div className="text-white text-lg mb-8">
          清理烟道，清洗防尘片。检测氧气探头是否有故障
        </div>
        <div className="flex space-x-8 w-full justify-center">
          <button
            onClick={() => {
              window.location.reload();
            }}
            className="px-10 py-3 bg-cyan-300 text-white text-xl rounded"
          >
            返回
          </button>
          <button
            onClick={() => {
              setStep("prepare");
            }}
            className="px-10 py-3 bg-orange-400 text-white text-xl rounded"
          >
            重新校准
          </button>
        </div>
      </div>
    );
  }

  // 三次吹拂界面
  if (step === "blow3Times") {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 bg-blue-900 rounded-xl border border-blue-400">
        <div className="flex-1 flex items-center justify-center w-full">
          <div className="w-full text-center">
            <div className="text-2xl font-bold text-white mb-4">
              请进行三次吹拂
            </div>
            <div className="text-xl font-bold text-white">(重踩三脚油门)</div>
          </div>
        </div>
        <div className="flex space-x-8 w-full justify-center mt-8">
          <button
            onClick={() => {
              setStep("prepare");
            }}
            className="px-10 py-3 bg-cyan-300 text-white text-xl rounded"
          >
            返回
          </button>
          <button
            onClick={() => {
              // 下一步逻辑可根据后续需求补充
              setStep("standardComplete");
            }}
            className="px-10 py-3 bg-blue-400 text-white text-xl rounded"
          >
            下一步
          </button>
        </div>
      </div>
    );
  }

  // 检测准备界面
  if (step === "prepare") {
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
            onClick={async () => {
              async function sendSequenceCommands() {
                try {
                  const port = window.serialPortValue?.port;
                  if (!port) {
                    console.log("未检测到已连接的串口，请先连接串口设备！");
                    return;
                  }
                  // 1. 发送 A2 5E
                  let writer = port.writable.getWriter();
                  await writer.write(new Uint8Array([0xa2, 0x5e]));
                  writer.releaseLock();
                  console.log("已发送 A2 5E 命令到串口！");
                  // 2. 等待 1 秒
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                  // 3. 发送 A0 01 5F
                  writer = port.writable.getWriter();
                  await writer.write(new Uint8Array([0xa0, 0x01, 0x5f]));
                  writer.releaseLock();
                  console.log("已发送 A0 01 5F 命令到串口！");
                  // 4. 再等 1 秒
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                  // 5. 发送 A9 57
                  writer = port.writable.getWriter();
                  await writer.write(new Uint8Array([0xa9, 0x57]));
                  writer.releaseLock();
                  console.log("已发送 A9 57 命令到串口！");
                } catch (err) {
                  console.log("串口命令发送失败：" + err.message);
                }
              }
              sendSequenceCommands();
            }}
            className="px-6 py-2 bg-sky-500 text-white rounded hover:bg-gray-600 transition duration-300"
          >
            校准
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default DieselPreCheckPanel;
