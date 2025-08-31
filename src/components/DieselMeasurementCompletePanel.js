import React, { useEffect, useState, useRef } from "react";
import apiBase from "../env/apiBase";

/**
 * 柴油检测完成阶段面板
 * @param {{
 *   dieselMeasurementCountdown: number,
 *   dieselMeasurementDone: boolean,
 *   isThrottleDownPhase: boolean,
 *   detectionType: string,
 *   smokeKValues: any[],
 *   resetAll: Function,
 *   setModalStatus: Function,
 *   setDieselMeasurementCountdown: Function,
 *   setIsThrottleDownPhase: Function,
 *   setDieselMeasurementDone: Function,
 *   selectedPlate: string,
 *   navigate: Function,
 *   result: string,
 *   highInputs: any,
 *   lowInputs: any,
 *   repairLevelDetails: any
 * }} props
 */
const DieselMeasurementCompletePanel = ({
  dieselMeasurementCountdown,
  setDieselMeasurementCountdown,
  dieselMeasurementDone,
  setDieselMeasurementDone,
  isThrottleDownPhase,
  setIsThrottleDownPhase,
  detectionType,
  smokeKValues,
  resetAll,
  setModalStatus,
  selectedPlate,
  navigate,
  result,
  highInputs,
  lowInputs,
  repairLevelDetails,
}) => {
  // 十进制显示
  const [b2Dec, setB2Dec] = useState(null);
  // A9十进制值依次填入
  const [a9Values, setA9Values] = useState([null, null, null]);
  // 阶段流程轮数
  const [phaseRound, setPhaseRound] = useState(0);
  // 记录A9返回计数
  const a9CountRef = useRef(0);

  // 进入页面时自动通过 Web Serial API 发送 A6 5A 指令
  useEffect(() => {
    // 进入页面先关闭所有已打开的串口，防止端口占用
    (async () => {
      if ("serial" in navigator) {
        try {
          const ports = await navigator.serial.getPorts();
          for (const port of ports) {
            try {
              await port.close();
            } catch (e) {
              // 忽略关闭异常
            }
          }
        } catch (e) {
          // 忽略获取端口异常
        }
      }
    })();

    let portRef = null;
    let writerRef = null;
    let readerRef = null;
    let timerRef = null;
    let sendCount = 0;
    let isUnmounted = false;

    async function connectAndSend() {
      // 直接使用缓存的串口
      const port = window.serialPortValue?.port;
      if (!port) {
        alert("未检测到已连接的串口，请先连接串口设备！");
        return;
      }
      if (!port.readable || !port.writable) {
        alert("串口不可用，请重新连接！");
        return;
      }
      if (port.readable.locked) {
        alert("串口流已被其他reader锁定，请先完成上一步操作或刷新页面后重试。");
        return;
      }
      try {
        writerRef = port.writable.getWriter();
        readerRef = port.readable.getReader();

        // 监听串口返回
        let readActive = true;
        (async function readLoop() {
          try {
            // 增加buffer缓存，处理分包/粘包
            let buffer = [];
            while (readActive) {
              const { value, done } = await readerRef.read();
              if (done || !value) break;
              // 拼接到buffer
              buffer = buffer.concat(Array.from(value));
              // 只保留最近40字节，防止无限增长
              if (buffer.length > 40) buffer = buffer.slice(-40);

              // 打印所有收到的原始数据（16进制显示）
              const rawHexStr = Array.from(value)
                .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                .join(" ");
              console.log("Raw Recv:", rawHexStr);
              console.log("Raw Recv length:", value.length);

              // 检查buffer中A6开头的包（假设A6包长度为5字节，可根据实际协议调整）
              for (let i = 0; i <= buffer.length - 5; i++) {
                if (buffer[i] === 0xa6) {
                  // 取A6包
                  const a6Packet = buffer.slice(i, i + 5);
                  // 打印16进制
                  const hexStr = a6Packet
                    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                    .join(" ");
                  console.log("Recv: " + hexStr);
                  // 打印第4、5字节
                  if (a6Packet.length >= 5) {
                    const b4 = a6Packet[3]
                      .toString(16)
                      .toUpperCase()
                      .padStart(2, "0");
                    const b5 = a6Packet[4]
                      .toString(16)
                      .toUpperCase()
                      .padStart(2, "0");
                    console.log(`${b4} ${b5}`);
                    // 打印十进制
                    const b2Dec = (a6Packet[3] * 256 + a6Packet[4]) * 0.01;
                    const b2DecFixed = Number(b2Dec.toFixed(3));
                    console.log(`十进制：${b2DecFixed}`);
                    setB2Dec(b2DecFixed);
                  }
                  // 匹配到后清空buffer，防止重复触发
                  buffer = [];
                  break;
                }
              }

              // 检查buffer中A9开头的包（假设A9包长度为5字节）
              for (let i = 0; i <= buffer.length - 5; i++) {
                if (buffer[i] === 0xa9) {
                  const a9Packet = buffer.slice(i, i + 5);
                  const hexStr = a9Packet
                    .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                    .join(" ");
                  console.log("Recv: " + hexStr);
                  if (a9Packet.length >= 5) {
                    const b4 = a9Packet[3]
                      .toString(16)
                      .toUpperCase()
                      .padStart(2, "0");
                    const b5 = a9Packet[4]
                      .toString(16)
                      .toUpperCase()
                      .padStart(2, "0");
                    console.log(`A9数据高低位: ${b4} ${b5}`);
                    const b2Dec = (a9Packet[3] * 256 + a9Packet[4]) * 0.01;
                    const b2DecFixed = Number(b2Dec.toFixed(3));
                    console.log(`A9十进制：${b2DecFixed}`);
                    // 每收到一次A9包，依次填写到a9Values
                    setA9Values((prev) => {
                      const next = [...prev];
                      const idx = next.findIndex((v) => v === null);
                      if (idx !== -1) next[idx] = b2DecFixed;
                      return next;
                    });
                  }
                  // 匹配到后清空buffer，防止重复触发
                  buffer = [];
                  break;
                }
              }
            }
          } catch (e) {
            // 读取异常
          }
        })();

        // 指令 A6 5A
        const command = new Uint8Array([0xa6, 0x5a]);
        const commandA9 = new Uint8Array([0xa9, 0x57]);

/*         // 用循环压缩指令发送
-      for (let round = 0; round < 3; round++) {
-        console.log(`第${round + 1}轮开始`);
-        for (let i = 0; i < 12; i++) {
-          await writerRef.write(command);
-          console.log("已发送: A6 5A");
-          await new Promise((res) => setTimeout(res, 200));
-        }
-        await writerRef.write(commandA9);
-        console.log("已发送: A9 57");
-        // 每轮A9 57后等待1秒，确保A9包能收到
-        await new Promise((res) => setTimeout(res, 1000));
-        console.log(`第${round + 1}轮结束`);
-      }
-
-      // 等待A9包返回
-      await new Promise((res) => setTimeout(res, 200));
-      // 不关闭串口
-      readActive = false;
-      if (readerRef) readerRef.releaseLock();
-      if (writerRef) writerRef.releaseLock(); */
   // 持续发送A6 5A指令直到流程结束
   while (!isUnmounted && !dieselMeasurementDone) {
     await writerRef.write(command);
     console.log("已发送: A6 5A");
     await new Promise((res) => setTimeout(res, 200));
   }

   // 发送完成后释放资源
   readActive = false;
   if (readerRef) readerRef.releaseLock();
   if (writerRef) writerRef.releaseLock();
     } catch (err) {
       console.log("串口异常", err);
       console.log("串口连接失败: " + err.message);
     }
   }
  // 迁移倒计时与阶段切换逻辑
  useEffect(() => {
    if (dieselMeasurementDone) return; // 已完成则不再倒计时
    if (dieselMeasurementCountdown > 0) {
      const timer = setInterval(() => {
        setDieselMeasurementCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    } else {
      // 当前阶段倒计时结束
      if (phaseRound === 0) {
        // 初始倒计时结束，进入油门踩到底阶段
        setIsThrottleDownPhase(true);
        setDieselMeasurementCountdown(3);
        setPhaseRound(1);
      } else if (isThrottleDownPhase) {
        // 从“油门踩到底”切到“松开油门”
        setIsThrottleDownPhase(false);
        // 发送一次 A9 57 指令
        if (writerRef) {
          const commandA9 = new Uint8Array([0xa9, 0x57]);
          writerRef.write(commandA9).then(() => {
            console.log("已发送: A9 57");
          });
        }
        setDieselMeasurementCountdown(10);
      } else {
        // “松开油门”倒计时结束
        if (phaseRound < 3) {
          setPhaseRound((r) => r + 1);
          setIsThrottleDownPhase(true);
          setDieselMeasurementCountdown(3);
        } else {
          setDieselMeasurementDone(true);
        }
      }
    }
  // eslint-disable-next-line
  }, [
    dieselMeasurementCountdown,
    isThrottleDownPhase,
    dieselMeasurementDone,
    setDieselMeasurementCountdown,
    setIsThrottleDownPhase,
    setDieselMeasurementDone,
    phaseRound,
    setPhaseRound,
  ]);

  // 新增loading状态
  const [aiLoading, setAiLoading] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 text-center p-6">
      <h3 className="text-2xl font-bold text-white">
        {dieselMeasurementDone
          ? "检测完成:请拔出取样枪"
          : isThrottleDownPhase
          ? "油门踩到底"
          : "松开油门"}
      </h3>
      {!dieselMeasurementDone && (
        <>
          <div className="text-6xl font-bold text-blue-400">
            {dieselMeasurementCountdown > 0 ? dieselMeasurementCountdown : null}
          </div>
          {b2Dec !== null && (
            <div className="text-5xl font-bold text-red-500 mt-2">
              实时值：{b2Dec}
            </div>
          )}
        </>
      )}
      {/* 新增2列3行文案 */}
      {detectionType === "smoke" && (
        <div className="grid grid-cols-2 gap-8 mt-4 text-white text-left w-full max-w-md">
          <div className="font-semibold text-lg"></div>
          <div className="font-semibold text-lg">烟度检测</div>
          <div className="font-semibold">第一次取值</div>
          <div>{a9Values[0] !== null ? a9Values[0] : "_"}</div>
          <div className="font-semibold">第二次取值</div>
          <div>{a9Values[1] !== null ? a9Values[1] : "_"}</div>
          <div className="font-semibold">第三次取值</div>
          <div>{a9Values[2] !== null ? a9Values[2] : "_"}</div>
          <div className="font-semibold">检测结果</div>
          <div>
            {a9Values.every((v) => v !== null)
              ? ((a9Values[0] + a9Values[1] + a9Values[2]) / 3).toFixed(3)
              : "_"}
          </div>
          <div className="font-semibold">检测限值</div>
          <div>_</div>
        </div>
      )}
      {detectionType === "nox" && (
        <div className="grid grid-cols-2 gap-8 mt-4 text-white text-left w-full max-w-md">
          <div className="font-semibold text-lg"></div>
          <div className="font-semibold text-lg">氮氧物检测</div>
          <div className="font-semibold">第一次取值</div>
          <div>_</div>
          <div className="font-semibold">第二次取值</div>
          <div>_</div>
          <div className="font-semibold">第三次取值</div>
          <div>_</div>
          <div className="font-semibold">检测结果</div>
          <div>合格/不合格</div>
          <div className="font-semibold">检测限值</div>
          <div>_</div>
        </div>
      )}
      <div className="flex space-x-4">
        <button
          onClick={() => {
            setModalStatus("dieselStandardComplete");
          }}
          className="px-6 py-2 bg-gradient-to-br from-gray-400 to-gray-600 text-white rounded hover:brightness-125 transition"
        >
          返回
        </button>
        <button
          onClick={() => {
            resetAll();
            setModalStatus("dieselPreCheck");
          }}
          className="px-6 py-2 bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded hover:brightness-125 transition"
        >
          重新检测
        </button>
        <button
          onClick={async () => {
            setAiLoading(true);
            try {
              const response = await apiBase.post(
                "/api/diesel-smoke-diagnosis",
                {
                  a9Values,
                  detectionResult: "合格/不合格",
                }
              );
              const data = response.data;
              if (data.success) {
                // 计算烟度平均值
                let highSmokeValue = "--";
                if (
                  Array.isArray(a9Values) &&
                  a9Values.length === 3 &&
                  a9Values.every((v) => typeof v === "number")
                ) {
                  const avg = (a9Values[0] + a9Values[1] + a9Values[2]) / 3;
                  highSmokeValue = avg.toFixed(3);
                }
                const reportData = {
                  obdResult: "合格/不合格", // 可根据实际数据替换
                  exhaustResult: "合格/不合格", // 可根据实际数据替换
                  highSmokeValue,
                  highSmokeLimit: "<=0.8",
                  noxValue: highInputs?.NO || "--",
                  noxLimit: "<=1200",
                  aiDiagnosis: data.diagnosis || "无诊断结果",
                };
                navigate("/diesel-ai-diagnosis", { state: { reportData } });
              } else {
                alert("诊断失败");
              }
            } catch (error) {
              //   alert("请求失败：" + error.message);
            } finally {
              setAiLoading(false);
            }
          }}
          className={`px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300 ${
            aiLoading ? "opacity-60 cursor-not-allowed" : ""
          }`}
          disabled={aiLoading}
        >
          {aiLoading ? "AI诊断中..." : "柴油车AI诊断"}
        </button>
      </div>
    </div>
  );
};

export default DieselMeasurementCompletePanel;
