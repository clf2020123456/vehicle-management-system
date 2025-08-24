import React from "react";

/**
 * 柴油车校准完成面板
 * @param {Object} props
 * @param {Function} props.setModalStatus
 * @param {string} props.detectionType
 * @param {Object} props.serialPort
 * @param {number} props.dieselCompleteCountdown
 */
const DieselStandardCompletePanel = ({
  setModalStatus,
  detectionType,
  dieselCompleteCountdown,
}) => {
  // 烟度/氮氧检测按钮点击
  const handleDetectClick = async () => {
    console.log("window.serialPortValue: ", window.serialPortValue);
    const port = window.serialPortValue?.port;
    if (port) {
      if (port.readable.locked) {
        console.warn(
          "串口流已被其他reader锁定，请先完成上一步操作或刷新页面后重试。"
        );
        alert("串口流已被其他reader锁定，请先完成上一步操作或刷新页面后重试。");
        return;
      }
      try {
        const writer = port.writable.getWriter();
        await writer.write(new Uint8Array([0xa8, 0x58]));
        writer.releaseLock();
        // 监听返回 A8 58
        const reader = port.readable.getReader();
        let gotResponse = false;
        const timeoutId = setTimeout(() => {
          if (!gotResponse) {
            console.warn("监听超时：未收到 A8 58 返回");
            reader.releaseLock();
          }
        }, 5000);

        while (!gotResponse) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 1) {
            for (let i = 0; i < value.length - 1; i++) {
              if (value[i] === 0xa8 && value[i + 1] === 0x58) {
                gotResponse = true;
                clearTimeout(timeoutId);
                console.log("收到 A8 58 返回");
                break;
              }
            }
          }
        }
        reader.releaseLock();
      } catch (error) {
        console.error("发送或监听 A8 58 失败:", error);
      }
    } else {
      console.warn("串口未打开，无法发送 A8 58");
    }
    setModalStatus("dieselMeasurementComplete");
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center p-6">
      {/*   <h3 className="text-xl font-bold mb-4 text-white">校准完成</h3> */}
      <div className="whitespace-pre-line text-white text-base leading-relaxed">
        将取样枪插入排气管
      </div>
      {/* 新增倒计时显示 */}
      <div className="text-6xl font-bold text-blue-400">
        {dieselCompleteCountdown}
      </div>
      <div className="flex space-x-4">
        <button
          onClick={() => {
            setModalStatus("dieselPreCheck");
          }}
          className="mt-6 px-6 py-2 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded hover:bg-gray-800 transition duration-300"
        >
          返回
        </button>
        {detectionType === "nox" ? (
          <button
            onClick={handleDetectClick}
            className="mt-6 px-6 py-2 bg-gradient-to-br from-[#F87171] to-[#EF4444] text-white rounded hover:bg-white transition duration-300"
          >
            氮氧检测
          </button>
        ) : (
          <button
            onClick={handleDetectClick}
            className="mt-6 px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
          >
            烟度测量
          </button>
        )}
      </div>
    </div>
  );
};

export default DieselStandardCompletePanel;
