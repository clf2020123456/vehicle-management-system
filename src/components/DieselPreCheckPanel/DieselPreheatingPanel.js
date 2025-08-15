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
}) => {
  // console.log("DieselPreheatingPanel received serialPort:", serialPort);
  const [preheatStatus, setPreheatStatus] = React.useState("preheating");

  React.useEffect(() => {
    console.log("useEffect triggered with serialPort:", serialPort);
    const sendPreheatCommand = async () => {
      if (serialPort && serialPort.writable) {
        if (serialPort.writable.locked) {
          console.warn("WritableStream 已锁定，跳过本次写入，防止并发冲突");
          return;
        }
        try {
          const writer = serialPort.writable.getWriter();
          console.log("准备写入命令 A1 5F");
          try {
            await writer.write(new Uint8Array([0xa1, 0x5f]));
            console.log("写入命令 A1 5F 完成");
          } finally {
            try {
              writer.releaseLock();
              console.log("WritableStream 锁已释放");
            } catch (e) {
              console.warn("释放 WritableStream 锁时出错，可能已释放", e);
            }
          }
          console.log("Sent preheat command A1 5F to serial port");

          // 监听返回 A1 FF 60
          const reader = serialPort.readable.getReader();
          let gotResponse = false;
          const timeoutId = setTimeout(() => {
            if (!gotResponse) {
              console.warn("监听超时：未收到 A1 FF 60 返回");
              setPreheatStatus("failed");
              try {
                reader.releaseLock();
              } catch (e) {
                console.warn("reader.releaseLock() 出错，可能已释放", e);
              }
            }
          }, 10000);

          while (!gotResponse) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value && value.length > 2) {
              console.log(
                "收到数据:",
                Array.from(value)
                  .map((b) => b.toString(16).padStart(2, "0"))
                  .join(" ")
              );
              for (let i = 0; i < value.length - 2; i++) {
                if (
                  (value[i] === 0xa1 &&
                    value[i + 1] === 0x00 &&
                    value[i + 2] === 0x5f) ||
                  (value[i] === 0xa1 &&
                    value[i + 1] === 0xff &&
                    value[i + 2] === 0x60)
                ) {
                  gotResponse = true;
                  clearTimeout(timeoutId);
                  console.log("收到 A1 FF 60 返回");
                  try {
                    if (serialPort.writable.locked) {
                      console.warn("WritableStream 已锁定，等待解锁");
                      await new Promise((resolve) => setTimeout(resolve, 100));
                    }
                    const writer2 = serialPort.writable.getWriter();
                    console.log("准备写入命令 A0 01 5F");
                    try {
                      await writer2.write(new Uint8Array([0xa0, 0x01, 0x5f]));
                      console.log("写入命令 A0 01 5F 完成");
                    } finally {
                      writer2.releaseLock();
                    }
                    console.log("Sent command A0 01 5F to serial port");

                    // 继续监听 A0 60，超时10秒
                    let gotSecondResponse = false;
                    const secondTimeoutId = setTimeout(() => {
                      if (!gotSecondResponse) {
                        console.warn("监听超时：未收到 A0 60 返回，预热失败");
                        setPreheatStatus("failed");
                        try {
                          reader.releaseLock();
                        } catch (e) {
                          console.warn(
                            "reader.releaseLock() 出错，可能已释放",
                            e
                          );
                        }
                      }
                    }, 10000);

                    while (!gotSecondResponse) {
                      const { value: val2, done: done2 } = await reader.read();
                      if (done2) break;
                      if (val2 && val2.length > 1) {
                        console.log(
                          "收到数据:",
                          Array.from(val2)
                            .map((b) => b.toString(16).padStart(2, "0"))
                            .join(" ")
                        );
                        for (let j = 0; j < val2.length - 1; j++) {
                          if (val2[j] === 0xa0 && val2[j + 1] === 0x60) {
                            gotSecondResponse = true;
                            clearTimeout(secondTimeoutId);
                            console.log("收到 A0 60 返回，预热成功");
                            setPreheatStatus("success");
                            if (onPreheatSuccess) {
                              onPreheatSuccess();
                            }
                            break;
                          }
                        }
                      }
                    }
                  } catch (error) {
                    console.error("Failed to send command A0 01 5F:", error);
                  }
                  break;
                }
              }
            }
          }
          reader.releaseLock();
        } catch (error) {
          console.error("Failed to send preheat command:", error);
        }
      }
    };
    sendPreheatCommand();
  }, [serialPort]);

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
          onClick={onBack}
          className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-gray-600 transition duration-300"
        >
          返回
        </button>
        <button
          onClick={onCalibrate}
          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
        >
          校准
        </button>
      </div>
    </div>
  );
};

export default DieselPreheatingPanel;
