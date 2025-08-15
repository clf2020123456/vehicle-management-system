import React, { useEffect, useState, useRef } from "react";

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
  const [phaseRound, setPhaseRound] = useState(1);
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
    let timerRef = null;
    let sendCount = 0;
    let isUnmounted = false;

    async function connectAndSend() {
      if (!("serial" in navigator)) {
        alert("当前浏览器不支持 Web Serial API，请使用最新版 Chrome 或 Edge。");
        return;
      }
      try {
        // 用户授权串口
        portRef = await navigator.serial.requestPort();
        await portRef.open({ baudRate: 9600 });
        writerRef = portRef.writable.getWriter();

        // 监听串口返回
        const reader = portRef.readable.getReader();
        let readActive = true;
        (async function readLoop() {
          try {
            while (readActive) {
              const { value, done } = await reader.read();
              if (done || !value) break;
              // 检查A6开头
              if (value[0] === 0xa6) {
                // 打印16进制
                const hexStr = Array.from(value)
                  .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                  .join(" ");
                console.log("Recv: " + hexStr);
                // 打印第2、3字节
                if (value.length >= 3) {
                  const b2 = value[1]
                    .toString(16)
                    .toUpperCase()
                    .padStart(2, "0");
                  const b3 = value[2]
                    .toString(16)
                    .toUpperCase()
                    .padStart(2, "0");
                  console.log(`${b2} ${b3}`);
                  // 打印十进制
                  const b2Dec = value[1] * 256 + value[2];
                  console.log(`十进制：${b2Dec}`);
                  setB2Dec(b2Dec);
                }
              }
              // 检查A9开头
              if (value[0] === 0xa9) {
                const hexStr = Array.from(value)
                  .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
                  .join(" ");
                console.log("Recv: " + hexStr);
                if (value.length >= 3) {
                  const b2 = value[1]
                    .toString(16)
                    .toUpperCase()
                    .padStart(2, "0");
                  const b3 = value[2]
                    .toString(16)
                    .toUpperCase()
                    .padStart(2, "0");
                  console.log(`A9数据高低位: ${b2} ${b3}`);
                  const b2Dec = value[1] * 256 + value[2];
                  console.log(`A9十进制：${b2Dec}`);
                  // 跳过第一个A9返回值
                  if (a9CountRef.current === 0) {
                    a9CountRef.current += 1;
                  } else {
                    setA9Values((prev) => {
                      const next = [...prev];
                      const idx = next.findIndex((v) => v === null);
                      if (idx !== -1) next[idx] = b2Dec;
                      return next;
                    });
                    a9CountRef.current += 1;
                  }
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

        // 用循环压缩指令发送
        for (let round = 0; round < 3; round++) {
          for (let i = 0; i < 5; i++) {
            await writerRef.write(command);
            console.log("已发送: A6 5A");
            await new Promise((res) => setTimeout(res, 500));
          }
          await writerRef.write(commandA9);
          console.log("已发送: A9 57");
        }
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(commandA9);
        console.log("已发送: A9 57");
        // 第2轮
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(commandA9);
        console.log("已发送: A9 57");
        // 第3轮
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(command);
        console.log("已发送: A6 5A");
        await new Promise((res) => setTimeout(res, 500));
        await writerRef.write(commandA9);
        console.log("已发送: A9 57");

        // 关闭串口
        readActive = false;
        reader.releaseLock();
        writerRef.releaseLock();
        await portRef.close();
      } catch (err) {
        console.log("串口连接失败: " + err.message);
      }
    }

    connectAndSend();

    return () => {
      isUnmounted = true;
      if (timerRef) clearInterval(timerRef);
      // 关闭读取
      // 由于readActive和reader在作用域内，已在上面处理
      if (writerRef) writerRef.releaseLock();
      if (portRef) portRef.close();
    };
  }, []);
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
      if (isThrottleDownPhase) {
        // 从“油门踩到底”切到“松开油门”
        setIsThrottleDownPhase(false);
        setDieselMeasurementCountdown(3);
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
          <div>合格/不合格</div>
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
          onClick={() => {
            if (!selectedPlate) {
              alert("请选择车牌号后再开始检测");
              return;
            }
            // 组装传递给新页面的诊断数据
            const reportData = {
              obdResult: "合格/不合格", // 这里可根据实际数据替换
              exhaustResult: "合格/不合格", // 这里可根据实际数据替换
              highSmokeValue: highInputs?.CO || "--",
              highSmokeLimit: "<=0.8",
              noxValue: highInputs?.NO || "--",
              noxLimit: "<=1200",
              aiDiagnosis: result || "无诊断结果",
            };
            navigate("/diesel-ai-diagnosis", {
              state: { reportData },
            });
          }}
          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
        >
          柴油车AI诊断
        </button>
      </div>
    </div>
  );
};

export default DieselMeasurementCompletePanel;
