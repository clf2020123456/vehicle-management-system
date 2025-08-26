import React, { useState } from "react";

/**
 * 校准操作React组件，点击按钮后通过Web Serial API进行串口通信，
 * 根据收到的命令弹出不同的Panel。
 */
export default function HandleCalibrate({
  onPreheating,
  onOtherCommand,
  onSerialPort,
  step,
  setStep,
}) {
  const [detectionType, setDetectionType] = useState("smoke");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCalibrate(type) {
    setDetectionType(type);
    setLoading(true);
    setError("");
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      console.log("handleCalibrate.js 获得的串口对象:", port);
      window.serialPortValue = { port }; // 缓存port对象到window

      // 这里的detectionType已由按钮点击时设置
      if (type === "smoke") {
        try {
          const writer = port.writable.getWriter();
          const sendData = new Uint8Array([0xa1, 0x5f]);
          const hexSend = Array.from(sendData)
            .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
            .join(" ");
          console.log("串口发送(smoke):", hexSend);
          await writer.write(sendData);
          writer.releaseLock();

          const reader = port.readable.getReader();
          let received = false;
          // 增加buffer缓存，处理分包
          let buffer = [];
          while (!received) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const hexRecv = Array.from(value)
                .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
                .join(" ");
              console.log("串口接收(smoke):", hexRecv);
              window.serialPortValue = { port, hexRecv }; // 缓存最新串口数据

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
                if (onPreheating) onPreheating();
                if (onSerialPort) onSerialPort(port);
                buffer = [];
                received = true;
              } else if (buffer.length >= 3) {
                setStep("prepare");
                if (onOtherCommand) onOtherCommand();
                if (onSerialPort) onSerialPort(port);
                buffer = [];
                received = true;
              }
            }
          }
          reader.releaseLock();
        } catch (err) {
          setError("发送 A1 5F 命令失败：" + err.message);
        }
      }

      if (type === "nox") {
        try {
          const writer = port.writable.getWriter();
          const sendData = new Uint8Array([0x01]);
          const hexSend = Array.from(sendData)
            .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
            .join(" ");
          console.log("串口发送(nox):", hexSend);
          await writer.write(sendData);
          writer.releaseLock();

          const reader = port.readable.getReader();
          let found = false;
          while (!found) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const hexRecv = Array.from(value)
                .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
                .join(" ");
              console.log("串口接收(nox):", hexRecv);
              window.serialPortValue = { port, hexRecv }; // 缓存最新串口数据
            }
            if (value && value.length >= 22) {
              for (let i = 0; i <= value.length - 22; i++) {
                if (value[i] === 0xfa) {
                  const packet = value.slice(i, i + 22);
                  if (packet.length === 22) {
                    found = true;
                    break;
                  }
                }
              }
            }
          }
          reader.releaseLock();
        } catch (err) {
          setError("发送 0x01 命令或监听FA包失败：" + err.message);
        }
      }
    } catch (error) {
      setError(error && error.message ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={() => handleCalibrate("smoke")}
        disabled={loading}
        className="flex flex-col items-center justify-center bg-gradient-to-br from-[#34D399] to-[#059669] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
      >
        烟度检测
      </button>

      <button
        onClick={() => handleCalibrate("nox")}
        disabled={loading}
        className="flex flex-col items-center justify-center bg-gradient-to-br from-[#F87171] to-[#EF4444] text-white mt-4 py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
      >
        氮氧检测
      </button>
    </div>
  );
}
