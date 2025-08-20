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
}) => {
  const [preheatStatus, setPreheatStatus] = React.useState("preheating");

  // 封装监听A8 58的异步函数
  async function waitForA858(reader, serialPort) {
    let gotA8Response = false;
    const a8TimeoutId = setTimeout(() => {
      if (!gotA8Response) {
        console.warn("监听超时：未收到 A8 58 返回，实时检测失败");
        setPreheatStatus("failed");
        try {
          reader.releaseLock();
        } catch (e) {
          console.warn("reader.releaseLock() 出错，可能已释放", e);
        }
      }
    }, 2000);

    while (!gotA8Response) {
      const { value: val4, done: done4 } = await reader.read();
      if (done4) break;
      if (val4 && val4.length > 1) {
        for (let m = 0; m < val4.length - 1; m++) {
          if (val4[m] === 0xa8 && val4[m + 1] === 0x58) {
            gotA8Response = true;
            clearTimeout(a8TimeoutId);
            setPreheatStatus("success");
            console.log("收到 A8 58 返回，监听步骤完成，立即发送 A9 57");
            // 立即发送A9 57
            try {
              if (serialPort && serialPort.writable) {
                if (serialPort.writable.locked) {
                  console.warn("WritableStream 已锁定，等待解锁");
                  await new Promise((resolve) => setTimeout(resolve, 100));
                }
                const writerA9 = serialPort.writable.getWriter();
                try {
                  await writerA9.write(new Uint8Array([0xa9, 0x57]));
                  console.log("已发送命令 A9 57，开始监听A9开头的数据");
                } finally {
                  writerA9.releaseLock();
                }
                // 监听A9开头的数据，打印第二和第三字节（16进制高位在前低位在后）
                let gotA9 = false;
                const a9TimeoutId = setTimeout(() => {
                  if (!gotA9) {
                    console.warn("监听超时：未收到 A9 开头的数据");
                    try {
                      reader.releaseLock();
                    } catch (e) {
                      console.warn("reader.releaseLock() 出错，可能已释放", e);
                    }
                  }
                }, 2000);
                while (!gotA9) {
                  const { value: valA9, done: doneA9 } = await reader.read();
                  if (doneA9) break;
                  if (valA9 && valA9.length > 2) {
                    for (let n = 0; n < valA9.length - 2; n++) {
                      if (valA9[n] === 0xa9) {
                        gotA9 = true;
                        clearTimeout(a9TimeoutId);
                        // 打印第二和第三字节（高位在前低位在后）
                        const high = valA9[n + 1];
                        const low = valA9[n + 2];
                        const highHex = high
                          .toString(16)
                          .padStart(2, "0")
                          .toUpperCase();
                        const lowHex = low
                          .toString(16)
                          .padStart(2, "0")
                          .toUpperCase();
                        const decValue = (high << 8) + low;
                        console.log(
                          `收到A9开头数据，第二字节: 0x${highHex}，第三字节: 0x${lowHex}（高位在前低位在后），合成十进制: ${decValue}`
                        );
                        if (typeof onStandardComplete === "function") {
                          onStandardComplete();
                        }
                        break;
                      }
                    }
                  }
                }
              }
            } catch (e) {
              console.error("发送 A9 57 失败：", e);
            }
            return true;
          }
        }
      }
    }
    return false;
  }

  React.useEffect(() => {
    console.log("useEffect triggered with serialPort:", serialPort);
    const sendPreheatCommand = async () => {
      if (serialPort && serialPort.writable) {
        if (serialPort.writable.locked) {
          console.warn("WritableStream 已锁定，跳过本次写入，防止并发冲突");
          return;
        }
        let reader;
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
          console.log("Sent preheat command A1 5E to serial port");

          // 监听返回 A1 FF 60
          reader = serialPort.readable.getReader();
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
                const isA1005F =
                  value[i] === 0xa1 &&
                  value[i + 1] === 0x00 &&
                  value[i + 2] === 0x5f;
                const isA1015E =
                  value[i] === 0xa1 &&
                  value[i + 1] === 0x01 &&
                  value[i + 2] === 0x5e;
                const isA1FF60 =
                  value[i] === 0xa1 &&
                  value[i + 1] === 0xff &&
                  value[i + 2] === 0x60;
                if (isA1FF60) {
                  console.log("收到 A1 FF 60 返回");
                  gotResponse = true;
                  clearTimeout(timeoutId);
                  console.log("收到 A1 FF 60 返回，发送 A0 01 5F");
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

                    // 继续监听 A0 60，超时2秒
                    let gotSecondResponse = false;
                    const secondTimeoutId = setTimeout(() => {
                      if (!gotSecondResponse) {
                        console.warn(
                          "监听超时：未收到 A0 60 返回，实时检测失败"
                        );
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
                    }, 2000);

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
                        let foundA0 = false;
                        let foundA2 = false;
                        for (let j = 0; j < val2.length - 1; j++) {
                          if (val2[j] === 0xa0 && val2[j + 1] === 0x60) {
                            // 收到A0 60，立即发送A2 5E
                            foundA0 = true;
                            gotSecondResponse = true;
                            clearTimeout(secondTimeoutId);
                            console.log("收到 A0 60 返回，立即发送 A2 5E");
                            // 发送A2 5E
                            try {
                              if (serialPort.writable.locked) {
                                console.warn("WritableStream 已锁定，等待解锁");
                                await new Promise((resolve) =>
                                  setTimeout(resolve, 100)
                                );
                              }
                              const writerA2 = serialPort.writable.getWriter();
                              try {
                                await writerA2.write(
                                  new Uint8Array([0xa2, 0x5e])
                                );
                                console.log("写入命令 A2 5E 完成");
                              } finally {
                                writerA2.releaseLock();
                              }
                              // 监听A2 5E反馈，2秒超时
                              let gotA2Response = false;
                              const a2TimeoutId = setTimeout(() => {
                                if (!gotA2Response) {
                                  console.warn(
                                    "监听超时：未收到 A2 5E 返回，实时检测失败"
                                  );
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
                              }, 2000);

                              while (!gotA2Response) {
                                const { value: val3, done: done3 } =
                                  await reader.read();
                                if (done3) break;
                                if (val3 && val3.length > 1) {
                                  console.log(
                                    "收到数据:",
                                    Array.from(val3)
                                      .map((b) =>
                                        b.toString(16).padStart(2, "0")
                                      )
                                      .join(" ")
                                  );
                                  for (let k = 0; k < val3.length - 1; k++) {
                                    if (
                                      val3[k] === 0xa2 &&
                                      val3[k + 1] === 0x5e
                                    ) {
                                      gotA2Response = true;
                                      clearTimeout(a2TimeoutId);
                                      setPreheatStatus("success");
                                      console.log(
                                        "收到 A2 5E 返回，立即发送 A8 58"
                                      );
                                      // 发送A8 58
                                      console.log("准备发送命令 A8 58");
                                      try {
                                        if (serialPort.writable.locked) {
                                          console.warn(
                                            "WritableStream 已锁定，等待解锁"
                                          );
                                          await new Promise((resolve) =>
                                            setTimeout(resolve, 100)
                                          );
                                        }
                                        const writerA8 =
                                          serialPort.writable.getWriter();
                                        try {
                                          await writerA8.write(
                                            new Uint8Array([0xa8, 0x58])
                                          );
                                          console.log(
                                            "写入命令 A8 58 完成，开始监听返回 A8 58"
                                          );
                                        } finally {
                                          writerA8.releaseLock();
                                        }
                                        // 监听A8 58
                                        await waitForA858(reader, serialPort);
                                      } catch (error) {
                                        console.error(
                                          "Failed to send command A8 58:",
                                          error
                                        );
                                      }
                                      break;
                                    }
                                  }
                                }
                              }
                            } catch (error) {
                              console.error(
                                "Failed to send command A2 5E:",
                                error
                              );
                            }
                            break;
                          }
                          if (val2[j] === 0xa2 && val2[j + 1] === 0x5e) {
                            // 收到A2 5E，立即发送A8 58
                            foundA2 = true;
                            gotSecondResponse = true;
                            clearTimeout(secondTimeoutId);
                            setPreheatStatus("success");
                            console.log("收到 A2 5E 返回，立即发送 A8 58");
                            try {
                              if (serialPort.writable.locked) {
                                console.warn("WritableStream 已锁定，等待解锁");
                                await new Promise((resolve) =>
                                  setTimeout(resolve, 100)
                                );
                              }
                              const writerA8 = serialPort.writable.getWriter();
                              try {
                                await writerA8.write(
                                  new Uint8Array([0xa8, 0x58])
                                );
                                console.log(
                                  "写入命令 A8 58 完成，开始监听返回 A8 58"
                                );
                              } finally {
                                writerA8.releaseLock();
                              }
                              // 监听A8 58
                              await waitForA858(reader, serialPort);
                            } catch (error) {
                              console.error(
                                "Failed to send command A8 58:",
                                error
                              );
                            }
                            break;
                          }
                        }
                        if (!foundA0 && !foundA2) {
                          gotSecondResponse = true;
                          clearTimeout(secondTimeoutId);
                          setPreheatStatus("failed");
                          console.warn("反馈值不是A0 60/A2 5E，实时检测失败");
                        }
                      }
                    }
                  } catch (error) {
                    console.error("Failed to send command A0 01 5F:", error);
                  }
                  break;
                } else if (isA1015E) {
                  console.log("收到 A1 01 5E 返回");
                  gotResponse = true;
                  clearTimeout(timeoutId);
                  console.log("收到 A1 01 5E 返回，发送 A2 5E");
                  try {
                    if (serialPort.writable.locked) {
                      console.warn("WritableStream 已锁定，等待解锁");
                      await new Promise((resolve) => setTimeout(resolve, 100));
                    }
                    const writer2 = serialPort.writable.getWriter();
                    console.log("准备写入命令 A2 5E");
                    try {
                      await writer2.write(new Uint8Array([0xa2, 0x5e]));
                      console.log("写入命令 A2 5E 完成");
                    } finally {
                      writer2.releaseLock();
                    }
                    console.log("Sent command A2 5E to serial port");

                    // 监听A2 5E反馈，2秒超时
                    let gotA2Response = false;
                    const a2TimeoutId = setTimeout(() => {
                      if (!gotA2Response) {
                        console.warn(
                          "监听超时：未收到 A2 5E 返回，实时检测失败"
                        );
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
                    }, 2000);

                    while (!gotA2Response) {
                      const { value: val3, done: done3 } = await reader.read();
                      if (done3) break;
                      if (val3 && val3.length > 1) {
                        console.log(
                          "收到数据:",
                          Array.from(val3)
                            .map((b) => b.toString(16).padStart(2, "0"))
                            .join(" ")
                        );
                        for (let j = 0; j < val3.length - 1; j++) {
                          if (val3[j] === 0xa2 && val3[j + 1] === 0x5e) {
                            gotA2Response = true;
                            clearTimeout(a2TimeoutId);
                            setPreheatStatus("success");
                            console.log("收到 A2 5E 返回，立即发送 A8 58");
                            // 发送A8 58
                            console.log("准备发送命令 A8 58");
                            try {
                              if (serialPort.writable.locked) {
                                console.warn("WritableStream 已锁定，等待解锁");
                                await new Promise((resolve) =>
                                  setTimeout(resolve, 100)
                                );
                              }
                              const writerA8 = serialPort.writable.getWriter();
                              try {
                                await writerA8.write(
                                  new Uint8Array([0xa8, 0x58])
                                );
                                console.log(
                                  "写入命令 A8 58 完成，开始监听返回 A8 58"
                                );
                              } finally {
                                writerA8.releaseLock();
                              }
                              // 监听A8 58
                              await waitForA858(reader, serialPort);
                            } catch (error) {
                              console.error(
                                "Failed to send command A8 58:",
                                error
                              );
                            }
                            break;
                          }
                        }
                      }
                    }
                  } catch (error) {
                    console.error("Failed to send command A2 5E:", error);
                  }
                  break;
                } else if (isA1005F) {
                  console.log("收到 A1 00 5F 返回");
                  gotResponse = true;
                  clearTimeout(timeoutId);
                  console.log("收到 A1 00 5F 返回，无需发送命令");
                  break;
                }
              }
            }
          }
          try {
            reader.releaseLock();
          } catch (e) {
            console.warn("释放 reader 锁时出错，可能已释放", e);
          }
        } catch (error) {
          console.error("Failed to send preheat command:", error);
          if (reader) {
            try {
              reader.releaseLock();
            } catch (e) {
              console.warn("释放 reader 锁时出错，可能已释放", e);
            }
          }
        }
      }
    };
    sendPreheatCommand();
  }, [serialPort]);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center p-6">
      <h3
        className={`text-xl font-bold mb-4 ${
          preheatStatus === "preheating"
            ? "text-yellow-600 animate-pulse"
            : "text-white"
        }`}
      >
        {preheatStatus === "preheating" ? "正在预热" : "预热失败"}
      </h3>
      <div
        className={`whitespace-pre-line text-base leading-relaxed ${
          preheatStatus === "preheating"
            ? "text-yellow-600 animate-pulse"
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
