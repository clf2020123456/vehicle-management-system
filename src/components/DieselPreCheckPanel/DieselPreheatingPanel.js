import React, { useEffect } from "react";

/**
 * 仪器正在预热面板
 * @param {Object} props
 * @param {Function} props.onBack 点击返回按钮的回调
 * @param {Function} props.onCalibrate 点击校准按钮的回调
 */
const DieselPreheatingPanel = ({
  onBack,
  onCalibrate,
  serialPort,
  onPreheatSuccess,
  onStandardComplete,
  setStep,
}) => {
  React.useEffect(() => {
    console.log("DieselPreheatingPanel 接收到的 serialPort:", serialPort);
  }, [serialPort]);

  // 打印window缓存的串口值
  React.useEffect(() => {
    console.log(
      "DieselPreheatingPanel 读取到的串口缓存:",
      window.serialPortValue
    );
  }, [serialPort]);
  const [preheatStatus, setPreheatStatus] = React.useState("preheating");

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center p-6">
      <h3
        className={`text-xl font-bold mb-4 ${
          preheatStatus === "failed"
            ? "text-red-600 animate-pulse"
            : "text-white"
        }`}
      >
        {preheatStatus === "preheating" ? "正在预热" : "预热失败"}
      </h3>
      <div
        className={`whitespace-pre-line text-base leading-relaxed ${
          preheatStatus === "failed"
            ? "text-red-600 animate-pulse"
            : "text-white"
        }`}
      >
        {preheatStatus === "preheating"
          ? "仪器正在预热中，请稍后尝试"
          : "预热失败"}
      </div>
      <div className="flex space-x-4 justify-center mt-6">
        <button
          onClick={() => {
            if (onBack) onBack();
            window.location.reload();
          }}
          className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-gray-600 transition duration-300"
        >
          返回
        </button>
        <button
          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
          onClick={async () => {
            // 优先使用 window.serialPortValue.port 作为缓存串口
            const port = window.serialPortValue?.port || serialPort;
            if (!port) {
              alert("串口未连接，无法发送预热命令");
              return;
            }
            try {
              const writer = port.writable.getWriter();
              await writer.write(new Uint8Array([0xa1, 0x5f]));
              writer.releaseLock();
              console.log("再次预热：已发送 A1 5F");
            } catch (err) {
              alert("发送 A1 5F 失败：" + err.message);
            }
          }}
        >
          再次预热
        </button>
      </div>
    </div>
  );
};

export default DieselPreheatingPanel;
