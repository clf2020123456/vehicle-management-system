import React, { useState, useEffect, useRef } from "react";
import API_BASE from "./env/apiBase";

const defaultFields = {
  plate: "",
  vin: "",
  engine: "",
  model: "",
  year: "",
  mileage: "",
  energy: "",
  drive: "",
};

const dieselSteps = [
  { code: "1", stage: "提示吹拂重踩油门三次", tip: "🔊「请重复踩油门三次」" },
  { code: "2", stage: "插入采样探头", tip: "🔊「请插入采样探头并确认」" },
  {
    code: "3",
    stage: "采样探头确认后倒计时",
    tip: "🔊「采样探头确认成功，准备中，请稍候」",
  },
  {
    code: "4",
    stage: "第一次检测开始",
    tip: "🔊「第一次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "5", stage: "第一次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "6",
    stage: "第一次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "7",
    stage: "第二次检测开始",
    tip: "🔊「第二次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "8", stage: "第二次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "9",
    stage: "第二次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "10",
    stage: "第三次检测开始",
    tip: "🔊「第三次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "11", stage: "第三次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "12",
    stage: "第三次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "13",
    stage: "检测结果播报",
    tip: "🔊「柴油车检测完成，排放数据已生成，请查看报告」",
  },
];

const gasolineSteps = [
  { code: "1", stage: "开始检测前倒计时", tip: "🔊「检测即将开始，请准备」" },
  { code: "2", stage: "按钮确认", tip: "🔊「请按下确认按钮，开始检测准备」" },
  {
    code: "3",
    stage: "设备进入自检流程",
    tip: "🔊「设备正在进行自检，请稍候」",
  },
  {
    code: "4",
    stage: "判断是否异常",
    tip: "🔊「正在判断数据是否异常，请稍候」",
  },
  {
    code: "5",
    stage: "若异常，提示调零",
    tip: "🔊「检测异常，请进行调零操作」",
  },
  { code: "6", stage: "插入取样枪提示", tip: "🔊「请插入取样枪并按下确认键」" },
  {
    code: "7",
    stage: "准备高怠速检测",
    tip: "🔊「准备进行高怠速工况检测，请等待」",
  },
  {
    code: "8",
    stage: "提示加速至高怠速转速",
    tip: "🔊「请将发动机转速提升至2500到3500转，保持稳定转速」",
  },
  {
    code: "9",
    stage: "高怠速检测开始（含报时）",
    tip: "🔊「高怠速检测开始，请保持稳定转速」🔊「剩余20秒，请继续保持转速」🔊「剩余10秒，请继续保持转速」🔊「高怠速检测完成」",
  },
  {
    code: "10",
    stage: "高怠速检测结束，松油门",
    tip: "🔊「检测结束，请松开油门，转速降至怠速状态」",
  },
  {
    code: "11",
    stage: "低怠速检测开始（含报时）",
    tip: "🔊「正在进行低怠速检测，请保持怠速状态」🔊「剩余20秒，请继续保持怠速」🔊「剩余10秒，请继续保持怠速」🔊「低怠速检测完成」",
  },
  {
    code: "12",
    stage: "检测完成，拔出取样枪",
    tip: "🔊「检测完成，请拔出取样枪」",
  },
  {
    code: "13",
    stage: "显示不合格窗口",
    tip: "🔊「检测未通过，请查看不合格项目」",
  },
  { code: "14", stage: "显示合格结果", tip: "🔊「检测合格，请查看检测报告」" },
  {
    code: "15",
    stage: "朗读报告结果（自动）",
    tip: "🔊「本次检测结果如下：碳氢化合物为 xx，一氧化碳为 xx，氮氧化物为 xx，车辆检测合格／不合格」🔊（附加检测说明 100～300 字）",
  },
  {
    code: "16",
    stage: "自动发送关机命令前提醒",
    tip: "🔊「检测结束，30秒后系统将自动关闭采样泵，请勿进行人为干预，这是自动化的过程」",
  },
];

const InspectionList = () => {
  const [selectedTab, setSelectedTab] = useState("before");
  const [plateOptions, setPlateOptions] = useState([]);
  const [selectedPlate, setSelectedPlate] = useState("");
  const [fieldsBefore, setFieldsBefore] = useState({ ...defaultFields });
  const [fieldsAfter, setFieldsAfter] = useState({ ...defaultFields });
  const [highIdleData, setHighIdleData] = useState(null); // 高怠速数据（平均值）
  const [lowIdleData, setLowIdleData] = useState(null); // 低怠速数据（平均值）
  const [highIdleAllData, setHighIdleAllData] = useState([]); // 高怠速所有组数据
  const [lowIdleAllData, setLowIdleAllData] = useState([]); // 低怠速所有组数据
  const [phase, setPhase] = useState("highIdle");
  const [deviceValueStep, setDeviceValueStep] = useState(""); // "", "viewing", "waitOBD"
  const [deviceValueCountdown, setDeviceValueCountdown] = useState(0);
  const [blowCountdown, setBlowCountdown] = useState(10);
  // modal 状态
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 新增：保存打开的串口对象
  const [serialPort, setSerialPort] = useState(null);

  // 新增：reader 和 writer 的引用，避免重复锁定
  const readerRef = useRef(null);
  const writerRef = useRef(null);

  // 新增：获取 reader
  function getReader() {
    if (readerRef.current) return readerRef.current;
    if (!serialPort) return null;
    readerRef.current = serialPort.readable.getReader();
    return readerRef.current;
  }

  // 新增：释放 reader
  async function releaseReader() {
    if (readerRef.current) {
      try {
        await readerRef.current.cancel();
      } catch (e) {
        // 忽略取消异常
      }
      if (readerRef.current) {
        try {
          readerRef.current.releaseLock();
        } catch (e) {
          // 忽略释放锁异常
        }
      }
      readerRef.current = null;
    }
  }

  // 新增：获取 writer
  async function getWriter() {
    if (writerRef.current) return writerRef.current;
    if (!serialPort) return null;
    writerRef.current = serialPort.writable.getWriter();
    return writerRef.current;
  }

  // 新增：释放 writer
  function releaseWriter() {
    if (writerRef.current) {
      writerRef.current.releaseLock();
      writerRef.current = null;
    }
  }

  // 倒计时状态，初始为0，>0时显示倒计时UI
  const [countdown, setCountdown] = useState(0);

  // 新增：自检倒计时状态
  const [selfCheckCountdown, setSelfCheckCountdown] = useState(0);

  // 声音开关，默认开启
  const [soundEnabled, setSoundEnabled] = useState(true);

  // 语音播报
  const [voiceList, setVoiceList] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // 新增：modal显示状态，normal: 默认检测步骤，preheating: 预热状态，preheatDone: 预热完成，realTime: 实时检测模式，prepSafety: 检测准备与安全事项，checkConnection: 检查设备连接
  const [modalStatus, setModalStatus] = useState("normal");

  // 计时器引用，避免多次创建
  const timerRef = useRef(null);

  // 新增：下一页 modal 显示控制
  const [showNextPageModal, setShowNextPageModal] = useState(false);

  // 新增：自检倒计时自动递减及切换逻辑
  useEffect(() => {
    if (modalStatus === "selfCheckMode" && selfCheckCountdown > 0) {
      const timer = setInterval(() => {
        setSelfCheckCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            // 3秒倒计时结束后，切换到“请插入取样枪”
            setModalStatus("insertSamplingGunConfirm");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [modalStatus, selfCheckCountdown]);

  useEffect(() => {
    if (deviceValueStep === "viewing" && deviceValueCountdown > 0) {
      const timer = setInterval(() => {
        setDeviceValueCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            // 3秒到期后切换到waitOBD
            setDeviceValueStep("waitOBD");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [deviceValueStep, deviceValueCountdown]);
  // 加载 voice 列表并选定音色
  useEffect(() => {
    function updateVoices() {
      const voices = window.speechSynthesis
        ? window.speechSynthesis.getVoices()
        : [];
      setVoiceList(voices);
      // 优先选用 zh-CN 且女声
      let zhVoices = voices.filter(
        (v) =>
          v.lang === "zh-CN" ||
          v.lang === "zh_CN" ||
          v.lang?.toLowerCase().startsWith("zh")
      );
      // 优先女声
      let femaleVoice =
        zhVoices.find(
          (v) =>
            v.name.includes("女") ||
            v.name.toLowerCase().includes("female") ||
            v.name.includes("Google 普通话") ||
            v.name.includes("Microsoft Huihui")
        ) ||
        zhVoices[0] ||
        voices[0];
      setSelectedVoice(femaleVoice || null);
    }
    updateVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);
  useEffect(() => {
    if (modalStatus === "calibrating") {
      handleCalibrateDevice();
    }
    // eslint-disable-next-line
  }, [modalStatus]);
  // 监听倒计时变化，自动切换状态和发送串口数据
  useEffect(() => {
    let intervalId = null;

    // 进入30秒倒计时时，每秒发送0x03到串口设备
    if (
      countdown > 0 &&
      (modalStatus === "highIdleThrottle" ||
        modalStatus === "releaseThrottleIdle")
    ) {
      if (serialPort) {
        if (!writerRef.current || writerRef.current.locked === false) {
          writerRef.current = serialPort.writable.getWriter();
        }
        intervalId = setInterval(() => {
          writerRef.current.write(new Uint8Array([0x03])).catch((e) => {
            console.error("发送0x03失败:", e);
          });
        }, 1000);
      }
    }

    // 倒计时结束时自动采集数据并切换状态
    if (countdown === 0) {
      if (modalStatus === "highIdleThrottle") {
        // 高怠速倒计时结束，采集高怠速数据
        fetchInspectionDataAndSave("highIdle");
        // 切换到低怠速检测状态，重新设置倒计时30秒
        setModalStatus("releaseThrottleIdle");
        setCountdown(30);
      } else if (modalStatus === "releaseThrottleIdle") {
        // 低怠速倒计时结束，采集低怠速数据
        fetchInspectionDataAndSave("lowIdle");
        // 检测流程结束，倒计时归0
        setModalStatus("pullOutSamplingGun");
        setCountdown(0);
      } else if (modalStatus === "prepareHighIdle") {
        // 预备高怠速，10秒倒计时完进入高怠速检测
        setModalStatus("highIdleThrottle");
        setCountdown(30);
      }
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (writerRef.current) {
        writerRef.current.releaseLock();
        writerRef.current = null;
      }
    };
  }, [countdown, modalStatus, serialPort]);
  useEffect(() => {
    if (deviceValueStep === "blowPrepare" && blowCountdown > 0) {
      const timer = setInterval(() => {
        setBlowCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            // 倒计时结束，切换到“请插入采样探头”页面
            setDeviceValueStep("");
            setModalStatus("insertSamplingGunConfirm");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [deviceValueStep, blowCountdown]);

  // InspectionList.js (已简化，重点关注 handleDieselStartDetection 修复部分)

  // 原有 handleDieselStartDetection 无监听逻辑，补充如下：
  async function handleDieselStartDetection() {
    if (serialPort) {
      try {
        // 🚀 第一步：直接发送 A1 5F（在倒计时结束立即执行）
        const writer = await getWriter();
        await writer.write(new Uint8Array([0xa1, 0x5f]));
        releaseWriter();
        console.log("已发送 A1 5F 到串口设备");

        // 第二步：监听串口是否返回 A1005F 或 A1FF60
        const reader = getReader();
        if (!reader) {
          console.error("无法获取串口读取器");
          setModalStatus("connectionError");
          setShowModal(true);
          return;
        }
        let gotResponse = false;

        const timeoutId = setTimeout(() => {
          console.warn("监听超时：未收到 A1005F 或 A1FF60");
          setModalStatus("connectionError");
          setShowModal(true);
          releaseReader();
        }, 5000);

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 2) {
            for (let i = 0; i < value.length - 2; i++) {
              const a = value[i];
              const b = value[i + 1];
              const c = value[i + 2];
              const hex = [a, b, c]
                .map((v) => v.toString(16).padStart(2, "0"))
                .join("")
                .toUpperCase();
              if (hex === "A1005F") {
                clearTimeout(timeoutId);
                setModalStatus("preheating");
                setShowModal(true);
                gotResponse = true;
                break;
              } else if (hex === "A1FF60") {
                clearTimeout(timeoutId);
                setModalStatus("preheatDone");
                setShowModal(true);
                gotResponse = true;
                break;
              }
            }
          }
          if (gotResponse) break;
        }

        releaseReader();
      } catch (e) {
        console.error("发送或监听 A1 5F 失败", e);
        setModalStatus("connectionError");
        setShowModal(true);
      }
    }
  }

  async function handleEnterRealtimeDetecting() {
    if (serialPort) {
      try {
        // 1. 显示“进入实时检测模式”
        setShowModal(true);
        setModalStatus("realtimeDetecting");

        // 2. 发送A0 01 5F
        const writer = serialPort.writable.getWriter();
        await writer.write(new Uint8Array([0xa0, 0x01, 0x5f]));
        writer.releaseLock();

        // 3. 等待至少3秒，或A060返回
        const reader = getReader();
        if (!reader) {
          console.error("无法获取串口读取器");
          setModalStatus("connectionError");
          setShowModal(true);
          return;
        }
        let gotA060 = false;
        let timerResolved = false;

        // a. 等待A060回包
        const waitForA060 = async () => {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value && value.length > 0) {
              const hexStr = Array.from(value)
                .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
                .join("");
              if (hexStr.includes("A060")) {
                gotA060 = true;
                break;
              }
            }
          }
        };
        // b. 等待3秒定时
        const wait3s = new Promise((resolve) =>
          setTimeout(() => {
            timerResolved = true;
            resolve();
          }, 3000)
        );
        // c. race等待
        await Promise.race([waitForA060(), wait3s]);

        // 4. 不管哪种先到，强制再等剩余时间保证页面停留3秒
        if (!timerResolved) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
        }

        releaseReader();

        // 5. 显示“校准设备”并发送A2 5E
        setModalStatus("calibrating");

        // 6. 发送A2 5E
        const writer2 = serialPort.writable.getWriter();
        await writer2.write(new Uint8Array([0xa2, 0x5e]));
        writer2.releaseLock();

        // 7. 监听A25E回包，等待3秒
        try {
          const reader2 = getReader();
          if (!reader2) {
            console.error("无法获取串口读取器");
            setModalStatus("connectionError");
            setShowModal(true);
            return;
          }
          let gotA25E = false;
          const timeoutPromise = new Promise((resolve) =>
            setTimeout(resolve, 3000)
          );

          const readA25E = async () => {
            while (!gotA25E) {
              const { value, done } = await reader2.read();
              if (done) break;
              if (value && value.length > 1) {
                for (let i = 0; i < value.length - 1; i++) {
                  if (value[i] === 0xa2 && value[i + 1] === 0x5e) {
                    gotA25E = true;
                    return;
                  }
                }
              }
            }
          };

          await Promise.race([readA25E(), timeoutPromise]);
          releaseReader();

          if (gotA25E) {
            // 收到A25E，显示“查看设备数值”页面并发送A957
            setModalStatus("viewingDeviceValue");
            const writer3 = serialPort.writable.getWriter();
            await writer3.write(new Uint8Array([0xa9, 0x57]));
            writer3.releaseLock();
          }
        } catch (error) {
          console.error("监听A25E回包失败:", error);
          setModalStatus("connectionError");
          setShowModal(true);
        }
      } catch (err) {
        console.error("实时检测或校准流程出错", err);
        setModalStatus("connectionError");
        setShowModal(true);
      }
    }
  }
  async function handleViewDeviceValue() {
    if (!serialPort) return;

    try {
      // 1. 状态切换，显示“查看设备数值”
      setDeviceValueStep("viewing");
      setDeviceValueCountdown(3);

      // 2. 发送A957
      const writer = serialPort.writable.getWriter();
      await writer.write(new Uint8Array([0xa9, 0x57]));
      writer.releaseLock();

      // 3. 监听返回以0x06开头的19字节数据
      const reader = getReader();
      if (!reader) {
        console.error("无法获取串口读取器");
        setDeviceValueStep("waitOBD");
        setDeviceValueCountdown(0);
        return;
      }
      const expectedLength = 19;
      let receivedBytes = [];
      let received = false;

      const readData = async () => {
        while (!received) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            for (let i = 0; i < value.length; i++) {
              receivedBytes.push(value[i]);
              if (receivedBytes.length === 1 && receivedBytes[0] !== 0x06) {
                throw new Error("数据开头不是0x06");
              }
              if (receivedBytes.length === expectedLength) {
                received = true;
                break;
              }
            }
          }
        }
      };

      // 4. 启动读取数据和3秒倒计时并行等待
      await Promise.race([
        readData(),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);

      releaseReader();

      if (
        receivedBytes.length === expectedLength &&
        receivedBytes[0] === 0x06
      ) {
        const parsed = parseInspectionData(receivedBytes);
        if (phase === "highIdle") {
          setHighIdleData(parsed);
        } else if (phase === "lowIdle") {
          setLowIdleData(parsed);
        }
        console.log("已保存检测数据：", parsed);

        // 跳转到“合格”页面
        setModalStatus("qualified");
      }

      // 5. 切换到OBD选择页面
      setDeviceValueStep("waitOBD");
      setDeviceValueCountdown(0);
    } catch (e) {
      // 错误处理
      setDeviceValueStep("waitOBD");
      setDeviceValueCountdown(0);
    }
  }

  async function handleCalibrateDevice() {
    if (serialPort) {
      try {
        // 1. 发送 A2 5E
        const writer = serialPort.writable.getWriter();
        await writer.write(new Uint8Array([0xa2, 0x5e]));
        writer.releaseLock();

        // 2. 监听回包 A2 5E
        const reader = getReader();
        if (!reader) {
          console.error("无法获取串口读取器");
          setModalStatus("connectionError");
          return;
        }
        let gotA25E = false;
        while (!gotA25E) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 1) {
            for (let i = 0; i < value.length - 1; i++) {
              if (value[i] === 0xa2 && value[i + 1] === 0x5e) {
                gotA25E = true;
                break;
              }
            }
          }
        }
        releaseReader();

        // 3. 显示“反馈接收成功”
        setModalStatus("calibrateSuccess");

        // 4. 3秒倒计时
        setTimeout(async () => {
          setModalStatus("viewingDeviceValue");
          // 发送A9 57
          const writer2 = serialPort.writable.getWriter();
          await writer2.write(new Uint8Array([0xa9, 0x57]));
          writer2.releaseLock();
          // 这里你可以开始处理查看设备数值的后续流程
        }, 3000);
      } catch (err) {
        console.error("设备校准/反馈失败", err);
        setModalStatus("connectionError");
      }
    } else {
      setModalStatus("connectionError");
    }
  }

  // 串口采集函数
  const fetchInspectionDataAndSave = async (whichPhase) => {
    const writer = serialPort.writable.getWriter();
    const reader = getReader();
    if (!reader) {
      console.error("无法获取串口读取器");
      writer.releaseLock();
      return;
    }
    await writer.write(new Uint8Array([0x03]));

    const expectedLength = 19;

    // 读取多组数据，直到没有更多数据或达到一定次数限制，防止死循环
    const maxGroups = 30; // 最大读取组数，防止无限循环
    let groupCount = 0;

    // 新增：存储所有采集数据的数组
    const allParsedData = [];

    // 新增：设置超时，防止长时间等待
    const startTime = Date.now();
    const maxWaitTime = 30000; // 最大等待时间30秒

    while (groupCount < maxGroups) {
      let receivedBytes = [];
      try {
        while (receivedBytes.length < expectedLength) {
          // 超时判断
          if (Date.now() - startTime > maxWaitTime) {
            console.warn("读取串口数据超时，退出循环");
            break;
          }
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            console.log("串口原始数据:", value);
            for (let i = 0; i < value.length; i++) {
              receivedBytes.push(value[i]);
              if (receivedBytes.length === 1 && receivedBytes[0] !== 0x06) {
                throw new Error("数据开头不是0x06");
              }
              if (receivedBytes.length === expectedLength) break;
            }
          }
        }
      } catch (error) {
        console.error("读取串口数据异常:", error);
        break;
      }
      if (receivedBytes.length !== expectedLength) {
        break; // 数据不足，退出循环
      }
      const parsed = parseInspectionData(receivedBytes);
      allParsedData.push(parsed);
      console.log(`采集到检测数据详细值 第${groupCount + 1}组:`, {
        HC: parsed.HC,
        CO: parsed.CO,
        CO2: parsed.CO2,
        O2: parsed.O2,
        NO: parsed.NO,
        RPM: parsed.RPM,
        oilTemp: parsed.oilTemp,
        lambda: parsed.lambda,
      });
      console.log(`采集到检测数据 第${groupCount + 1}组`, whichPhase, parsed);

      groupCount++;
    }

    // 计算平均值函数
    function calculateAverage(dataArray) {
      const sum = dataArray.reduce(
        (acc, cur) => {
          acc.HC += cur.HC;
          acc.CO += cur.CO;
          acc.CO2 += cur.CO2;
          acc.O2 += cur.O2;
          acc.NO += cur.NO;
          acc.RPM += cur.RPM;
          acc.oilTemp += cur.oilTemp;
          acc.lambda += cur.lambda;
          return acc;
        },
        {
          HC: 0,
          CO: 0,
          CO2: 0,
          O2: 0,
          NO: 0,
          RPM: 0,
          oilTemp: 0,
          lambda: 0,
        }
      );
      const count = dataArray.length;
      return {
        HC: (sum.HC / count) * 1e-6,
        CO: (sum.CO / count) * 1e-2,
        CO2: (sum.CO2 / count) * 1e-2,
        O2: (sum.O2 / count) * 1e-2,
        NO: sum.NO / count,
        RPM: sum.RPM / count,
        oilTemp: sum.oilTemp / count,
        lambda: sum.lambda / count,
      };
    }

    // 计算平均值并保存
    if (allParsedData.length > 0) {
      const averageData = calculateAverage(allParsedData);
      if (whichPhase === "highIdle") {
        setHighIdleData(averageData);
        setHighIdleAllData(allParsedData);
        console.log("保存高怠速所有组数据:", allParsedData);
      } else if (whichPhase === "lowIdle") {
        setLowIdleData(averageData);
        setLowIdleAllData(allParsedData);
        console.log("保存低怠速所有组数据:", allParsedData);
      }
      console.log(`采集到${whichPhase}数据平均值`, averageData);
    }

    writer.releaseLock();
    releaseReader();
  };

  // 新增：倒计时自动递减
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);
  function parseInspectionData(receivedBytes) {
    if (!receivedBytes || receivedBytes.length < 19) return null;
    function getUint16(high, low) {
      return (high << 8) | low;
    }
    return {
      HC: getUint16(receivedBytes[1], receivedBytes[2]),
      CO: getUint16(receivedBytes[3], receivedBytes[4]),
      CO2: getUint16(receivedBytes[5], receivedBytes[6]),
      O2: getUint16(receivedBytes[7], receivedBytes[8]),
      NO: getUint16(receivedBytes[9], receivedBytes[10]),
      RPM: getUint16(receivedBytes[11], receivedBytes[12]),
      oilTemp: getUint16(receivedBytes[13], receivedBytes[14]),
      lambda: getUint16(receivedBytes[15], receivedBytes[16]),
    };
  }

  const handleTabChange = (tab) => setSelectedTab(tab);

  const handlePlateChange = (e) => {
    const plate = e.target.value.trim();
    setSelectedPlate(plate);
    // 从 plateOptions 中找到对应的完整信息
    const selectedInfo = plateOptions.find((item) => item.plate === plate);
    if (selectedInfo) {
      const baseFields = {
        plate: selectedInfo.plate || "",
        vin: selectedInfo.vin || "",
        engine: selectedInfo.engineNo || "",
        model: selectedInfo.model || "",
        year: selectedInfo.year || "",
        mileage: selectedInfo.mileage || "",
        energy: selectedInfo.energyType || "",
        drive: selectedInfo.driveType || "",
      };
      setFieldsBefore(baseFields);
      setFieldsAfter(baseFields);
    } else {
      setFieldsBefore((prev) => ({ ...defaultFields, plate }));
      setFieldsAfter((prev) => ({ ...defaultFields, plate }));
    }
  };

  // 组件加载时请求车牌列表

  useEffect(() => {
    API_BASE.get("/api/plates")
      .then((response) => {
        if (response.data && response.data.success) {
          setPlateOptions(response.data.data);
          if (response.data.data.length > 0) {
            // 不默认选中任何车牌，用户需手动选择
            // setSelectedPlate(response.data.data[0].plate);
            // handlePlateChange({
            //   target: { value: response.data.data[0].plate },
            // });
          }
        }
      })
      .catch((err) => {
        console.error("获取车牌列表失败:", err);
      });
  }, []);

  // 新增：监听串口返回，检查 A1005F 和 A1FF60
  useEffect(() => {
    if (!serialPort) return;

    let isCancelled = false;
    let reader = null;

    const readLoop = async () => {
      try {
        reader = getReader();
        if (!reader) {
          console.error("无法获取串口读取器");
          return;
        }
        while (!isCancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            console.log("串口收到数据:", value);
            const hexStr = Array.from(value)
              .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
              .join("");
            if (hexStr.includes("A1005F")) {
              setModalStatus("preheating");
              setShowModal(true);
            } else if (hexStr.includes("A1FF60")) {
              setModalStatus("preheatDone");
              setShowModal(true);
            }
          }
        }
      } catch (err) {
        console.error("串口读取失败:", err);
      } finally {
        releaseReader();
      }
    };

    readLoop();

    return () => {
      isCancelled = true;
      if (reader) {
        reader.cancel().catch(() => {});
      }
    };
  }, [serialPort]);

  const renderFields = (fields, tab) => (
    <div className="space-y-4">
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车牌号：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.plate}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">VIN：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.vin}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">发动机号：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.engine}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车型：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.model}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">年份：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.year}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">行驶里程：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.mileage}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">能源类型：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.energy}
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">驱动类型：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-gray-700 select-none">
          {fields.drive}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>
      {/* 内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-md rounded-lg p-10 w-[480px]">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-8">
            检测信息
          </h2>
          {/* 选择车牌 */}
          <div className="mb-6 flex flex-row items-center justify-center space-x-4">
            <label
              className="text-gray-700 text-base font-medium"
              htmlFor="plate-select"
              style={{ whiteSpace: "nowrap" }}
            >
              选择车牌
            </label>
            <select
              id="plate-select"
              value={selectedPlate}
              onChange={handlePlateChange}
              className="w-60 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value=""> </option>
              {plateOptions.map(({ plate, plateColor }, index) => (
                <option key={`${plate}-${plateColor}-${index}`} value={plate}>
                  {plate} {plateColor ? `(${plateColor})` : ""}
                </option>
              ))}
            </select>
          </div>
          {/* tab 切换 */}
          <div className="flex justify-center mb-6">
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ${
                selectedTab === "before"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("before")}
            >
              治理前检测
            </button>
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ml-2 ${
                selectedTab === "after"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("after")}
            >
              治理后检测
            </button>
          </div>
          {/* tab 内容 */}
          <div className="bg-gray-50 border border-gray-200 rounded-b-lg p-6">
            {selectedTab === "before"
              ? renderFields(fieldsBefore, "before")
              : renderFields(fieldsAfter, "after")}
          </div>
          {/* 操作按钮 */}
          <div className="flex justify-between mt-8">
            <button
              onClick={() =>
                window.history.length > 1
                  ? window.history.back()
                  : (window.location.href = "/")
              }
              className="px-8 py-3 bg-white border border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200"
            >
              返回
            </button>
            <button
              onClick={async () => {
                try {
                  // 请求用户选择串口
                  const port = await navigator.serial.requestPort();
                  // 打开串口，设置波特率等参数
                  await port.open({ baudRate: 9600 });
                  console.log("串口已打开:", port);
                  setSerialPort(port); // 新增：保存串口对象，供后续读取使用
                  // 这里可以添加后续的 TCP 通讯逻辑，示例先打印串口信息

                  const energy =
                    selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy;
                  if (
                    energy === "柴油车" ||
                    energy === "汽油车" ||
                    energy === "天然气车"
                  ) {
                    if (energy === "柴油车") {
                      setCountdown(3);
                      const countdownInterval = setInterval(() => {
                        setCountdown((prev) => {
                          if (prev <= 1) {
                            clearInterval(countdownInterval);
                            setCountdown(0);

                            // 👇异步部分要用独立函数，不要放在setInterval回调里
                            handleDieselStartDetection();

                            return 0;
                          }
                          return prev - 1;
                        });
                      }, 1000);
                    } else if (energy === "汽油车") {
                      // 汽油车发送数据 02 到串口
                      const writer = port.writable.getWriter();
                      const data = new Uint8Array([0x02]);
                      await writer.write(data);
                      writer.releaseLock();

                      setShowModal(true);
                      setModalStatus("prepSafety");
                      setCurrentStep(0);
                    } else {
                      setShowModal(true);
                      setCurrentStep(0);
                    }
                  } else {
                    // 其他能源类型可在此扩展
                  }
                } catch (error) {
                  console.error("串口选择或打开失败:", error);
                  alert("串口选择或打开失败，请检查设备连接和权限。");
                }
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200"
            >
              开始检测
            </button>
          </div>
        </div>
      </div>
      {/* 倒计时 Modal */}
      {countdown > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative flex flex-col items-center">
            <h3 className="text-2xl font-bold mb-4">
              {modalStatus === "highIdleThrottle"
                ? "高怠速倒计时"
                : modalStatus === "releaseThrottleIdle"
                ? "低怠速倒计时"
                : "倒计时"}
            </h3>
            <div className="text-6xl font-bold text-blue-600">{countdown}</div>
            <div className="mt-4 text-gray-700">检测即将开始，请稍候...</div>
          </div>
        </div>
      )}
      {/* 检测步骤 Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative">
            {modalStatus === "preheating" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  表示正在预热状态
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    关闭
                  </button>
                </div>
              </>
            )}
            {modalStatus === "selfCheckMode" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  请等待设备进入自检模式结束
                </h3>
                {selfCheckCountdown > 0 ? (
                  <div className="text-center text-6xl font-bold text-blue-600 mb-4">
                    {selfCheckCountdown}
                  </div>
                ) : (
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setModalStatus("insertSamplingGunConfirm");
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      请插入取样枪
                    </button>
                  </div>
                )}
              </>
            )}
            {modalStatus === "preheatDone" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  已经完成预热，可以执行下一步操作
                </h3>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    关闭
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        setShowModal(true);
                        setModalStatus("realtimeDetecting"); // 显示进入实时检测模式
                        // 发送 A0 01 5F，等待 A060
                        if (serialPort) {
                          // 1. 发送 A0 01 5F
                          const writer = serialPort.writable.getWriter();
                          await writer.write(
                            new Uint8Array([0xa0, 0x01, 0x5f])
                          );
                          writer.releaseLock();

                          // 2. 至少等待3秒，期间监听A060回包
                          const reader = serialPort.readable.getReader();
                          let gotA060 = false;
                          let timerResolved = false;

                          // 3秒定时器
                          const wait3s = new Promise((resolve) =>
                            setTimeout(() => {
                              timerResolved = true;
                              resolve();
                            }, 3000)
                          );

                          // 监听A060回包
                          const waitA060 = async () => {
                            while (true) {
                              const { value, done } = await reader.read();
                              if (done) break;
                              if (value && value.length > 0) {
                                // 检查是否包含A060
                                for (let i = 0; i < value.length - 1; i++) {
                                  if (
                                    value[i] === 0xa0 &&
                                    value[i + 1] === 0x60
                                  ) {
                                    gotA060 = true;
                                    return;
                                  }
                                }
                              }
                            }
                          };

                          await Promise.race([waitA060(), wait3s]);

                          // 保证页面最少停留3秒
                          if (!timerResolved)
                            await new Promise((r) => setTimeout(r, 3000));
                          reader.releaseLock();

                          // 3秒倒计时等待
                          await new Promise((resolve) =>
                            setTimeout(resolve, 3000)
                          );

                          // 进入“校准设备”页面
                          // 发送A2 5E
                          setModalStatus("calibrating");
                          const writer2 = serialPort.writable.getWriter();
                          await writer2.write(new Uint8Array([0xa2, 0x5e]));
                          writer2.releaseLock();
                        } else {
                          setModalStatus("connectionError");
                        }
                      } catch (err) {
                        console.error("实时检测或校准流程出错", err);
                        setModalStatus("connectionError");
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    下一步
                  </button>
                </div>
              </>
            )}
            {/* === 新增：设备数值查看与OBD选择 Modal === */}
            {deviceValueStep === "viewing" && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative flex flex-col items-center">
                  <h3 className="text-xl font-bold mb-4">查看设备数值</h3>
                  <div className="text-6xl font-bold text-blue-600">
                    {deviceValueCountdown > 0 ? deviceValueCountdown : null}
                  </div>
                  <div className="mt-4 text-gray-700">正在读取设备数值...</div>
                </div>
              </div>
            )}
            {deviceValueStep === "blowPrepare" && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative flex flex-col items-center">
                  <h3 className="text-xl font-bold mb-4">吹拂准备</h3>
                  <div className="text-6xl font-bold text-blue-600 mb-2">
                    {blowCountdown}
                  </div>
                  <div className="mt-4 text-gray-700">请准备好进行吹拂...</div>
                </div>
              </div>
            )}

            {deviceValueStep === "waitOBD" && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative flex flex-col items-center">
                  <h3 className="text-xl font-bold mb-4">是否读取OBD数据？</h3>
                  <div className="flex space-x-4 mt-6">
                    <button
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg"
                      onClick={() => {
                        setDeviceValueStep("");
                        setModalStatus("blowPrepare");
                      }}
                    >
                      需要
                    </button>
                    <button
                      className="px-6 py-2 bg-gray-400 text-white rounded-lg"
                      onClick={() => {
                        setDeviceValueStep("");
                        setModalStatus("blowPrepare");
                      }}
                    >
                      不需要
                    </button>
                  </div>
                </div>
              </div>
            )}
            {modalStatus === "realtimeDetecting" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  进入实时检测模式
                </h3>
                <div className="text-center text-gray-600 mb-4">
                  正在等待设备反馈，请稍候…
                </div>
              </>
            )}
            {modalStatus === "calibrating" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">校准设备</h3>
                <div className="text-center text-gray-600 mb-4">
                  正在等待设备反馈，请稍候…
                </div>
              </>
            )}
            {modalStatus === "calibrateSuccess" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-green-600">
                  反馈接收成功
                </h3>
                <div className="text-center text-gray-600 mb-4">
                  即将查看设备数值…
                </div>
              </>
            )}
            {modalStatus === "zeroingFailed" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-red-600">
                  调零失败
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    确认
                  </button>
                </div>
              </>
            )}
            {modalStatus === "viewingDeviceValue" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  查看设备数值
                </h3>
                <div className="text-center text-gray-600 mb-4">
                  已请求设备数据，请稍候…
                </div>
              </>
            )}
            {modalStatus === "pumpOpenFailed" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-red-600">
                  打开泵失败
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    确认
                  </button>
                </div>
              </>
            )}

            {modalStatus === "preheatFailed" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-red-600">
                  没有进入预热状态
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    关闭
                  </button>
                </div>
              </>
            )}
            {modalStatus === "preheatSuccess" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-green-600">
                  预热成功
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    继续
                  </button>
                </div>
              </>
            )}
            {modalStatus === "prepSafety" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  检测准备与安全事项
                </h3>
                <div className="mb-4 text-gray-700 whitespace-pre-line text-sm leading-relaxed">
                  1、发动机预热 (冷却液温度80°以上)
                  {"\n"}2、三元催化预热到工作温度
                  {"\n"}3、关闭空调，灯光等负载设备
                  {"\n"}4、检查设备滤芯管路连接是否正常
                  {"\n"}5、排气管与水杯内有无积水
                </div>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={async () => {
                      if (!serialPort) {
                        // 串口未打开，显示倒计时5秒后显示错误页面
                        setCountdown(5);
                        const countdownInterval = setInterval(() => {
                          setCountdown((prev) => {
                            if (prev <= 1) {
                              clearInterval(countdownInterval);
                              setCountdown(0);
                              setModalStatus("connectionError");
                              return 0;
                            }
                            return prev - 1;
                          });
                        }, 1000);
                        return;
                      }

                      // 新增：显示设备进入自检模式的提示
                      setModalStatus("selfCheckMode");
                      setCountdown(5);

                      // 先释放已有的 reader 和 writer，避免重复锁定
                      await releaseReader();
                      releaseWriter();

                      const writer = await getWriter();
                      const reader = getReader();

                      if (!reader) {
                        console.error("无法获取串口读取器");
                        setCountdown(0);
                        setModalStatus("connectionError");
                        return;
                      }

                      // 辅助函数：发送数据并等待接收特定字节
                      async function sendAndWaitForResponse(sendByte) {
                        await writer.write(new Uint8Array([sendByte]));
                        console.log(
                          `发送字节: 0x${sendByte
                            .toString(16)
                            .padStart(2, "0")}`
                        );

                        return new Promise((resolve, reject) => {
                          let timeoutId = null;
                          let received = false;

                          // 设置超时，3秒未收到期望字节则拒绝
                          timeoutId = setTimeout(() => {
                            // 超时后显示设备连接异常提示
                            setCountdown(0);
                            setModalStatus("connectionError"); // 设置为“检查设备是否连接存在异常”
                            setShowModal(true); // 显示modal
                            reject(new Error("等待响应超时"));
                          }, 3000);

                          (async () => {
                            try {
                              while (true) {
                                const { value, done } = await reader.read();
                                if (done) {
                                  reject(new Error("读取结束"));
                                  break;
                                }
                                if (value && value.length > 0) {
                                  console.log("串口收到数据:", value);
                                  for (let i = 0; i < value.length; i++) {
                                    const byte = value[i];
                                    if (byte === 0x15) {
                                      console.log("串口收到特殊字节 0x15");
                                      clearTimeout(timeoutId);
                                      // 根据不同的命令来显示不同的错误页面
                                      if (sendByte === 0x0e) {
                                        // 发送 0x0E 时收到 0x15，显示“调零失败”页面
                                        setCountdown(0);
                                        setModalStatus("zeroingFailed"); // 设置为"调零失败"
                                        setShowModal(true); // 显示modal
                                      } else if (sendByte === 0x01) {
                                        // 发送 0x01 时收到 0x15，显示“打开泵失败”页面
                                        setCountdown(0);
                                        setModalStatus("pumpOpenFailed"); // 设置为"打开泵失败"
                                        setShowModal(true); // 显示modal
                                      }
                                      reject(new Error(`收到0x15，流程中断`));
                                      return;
                                    } else if (byte === 0x06) {
                                      console.log("串口收到特殊字节 0x06");
                                      received = true;
                                      clearTimeout(timeoutId);
                                      resolve(0x06); // 返回正常的响应
                                      return;
                                    }
                                  }
                                }
                              }
                            } catch (error) {
                              console.error("读取串口数据失败:", error);
                              clearTimeout(timeoutId);
                              reject(error);
                            }
                          })();
                        });
                      }

                      try {
                        setModalStatus("selfCheckMode");

                        // 1. 发送 0x00，等待 0x06 或 0x15，0x15 视为异常中断
                        await sendAndWaitForResponse(0x00);

                        // 2. 发送 0x0E，等待 0x06 或 0x15，0x15 视为异常中断
                        await sendAndWaitForResponse(0x0e);

                        // 3. 发送 0x01，等待 0x06 或 0x15，0x15 视为异常中断
                        await sendAndWaitForResponse(0x01);

                        // 4. 发送 0x03，完成流程
                        await writer.write(new Uint8Array([0x03]));
                        console.log("发送字节: 0x03");

                        // 等待接收以0x06开头的19字节数据
                        const expectedLength = 19;
                        let receivedBytes = [];
                        while (receivedBytes.length < expectedLength) {
                          const { value, done } = await reader.read();
                          if (done) {
                            throw new Error("读取结束");
                          }
                          if (value && value.length > 0) {
                            console.log("串口收到数据:", value);
                            for (let i = 0; i < value.length; i++) {
                              receivedBytes.push(value[i]);
                              if (
                                receivedBytes.length === 1 &&
                                receivedBytes[0] !== 0x06
                              ) {
                                throw new Error("数据开头不是0x06");
                              }
                              if (receivedBytes.length === expectedLength) {
                                break;
                              }
                            }
                          }
                        }
                        if (
                          receivedBytes.length === expectedLength &&
                          receivedBytes[0] === 0x06
                        ) {
                          const parsed = parseInspectionData(receivedBytes); // 解析函数上面已给
                          if (phase === "highIdle") {
                            setHighIdleData(parsed);
                          } else if (phase === "lowIdle") {
                            setLowIdleData(parsed);
                          }
                          // 你可以在这里做日志、页面流程跳转等其他操作
                          console.log("已保存检测数据：", parsed);
                        }
                        setCountdown(0);
                        // 新增：显示确认弹窗，等待用户确认后再进入下一步
                        setModalStatus("confirmNextStep");
                        setShowModal(true);
                      } catch (error) {
                        console.error("串口通信异常:", error);
                        setCountdown(0);
                        setModalStatus("connectionError");
                      } finally {
                        await releaseReader();
                        releaseWriter();
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    同意并继续
                  </button>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    取消
                  </button>
                </div>
              </>
            )}
            {modalStatus === "confirmNextStep" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  设备进入自检模式
                </h3>
                {selfCheckCountdown > 0 && (
                  <div className="text-center text-6xl font-bold text-blue-600 mb-4">
                    {selfCheckCountdown}
                  </div>
                )}
                <p className="text-center mb-4">请确认后进入下一步操作。</p>
                <div className="flex justify-center space-x-4">
                  <button
                    disabled={selfCheckCountdown > 0}
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("selfCheckMode");
                      setSelfCheckCountdown(3);
                      setShowModal(true);
                    }}
                    className={`px-4 py-2 rounded text-white hover:bg-blue-700 ${
                      selfCheckCountdown > 0
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600"
                    }`}
                  >
                    {selfCheckCountdown > 0
                      ? `请等待 ${selfCheckCountdown} 秒`
                      : "确认"}
                  </button>
                </div>
              </>
            )}
            {modalStatus === "normal" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  {(selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy) === "汽油车"
                    ? "汽油车检测步骤"
                    : (selectedTab === "before"
                        ? fieldsBefore.energy
                        : fieldsAfter.energy) === "天然气车"
                    ? "天然气车检测步骤"
                    : "柴油车检测步骤"}
                </h3>
                {/* 声音开关 */}
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="sound-switch"
                    checked={soundEnabled}
                    onChange={() => setSoundEnabled((prev) => !prev)}
                    className="form-checkbox h-4 w-4 text-blue-600"
                  />
                  <label
                    htmlFor="sound-switch"
                    className="ml-2 text-gray-700 select-none"
                  >
                    朗读声音 {soundEnabled ? "开" : "关"}
                  </label>
                </div>
                <table className="w-full mb-6 border">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1">步骤编号</th>
                      <th className="border px-2 py-1">操作阶段</th>
                      <th className="border px-2 py-1">语音提示内容</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-2 py-1 text-center">
                        {(selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "汽油车" ||
                        (selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "天然气车"
                          ? gasolineSteps[currentStep].code
                          : dieselSteps[currentStep].code}
                      </td>
                      <td className="border px-2 py-1">
                        {(selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "汽油车" ||
                        (selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "天然气车"
                          ? gasolineSteps[currentStep].stage
                          : dieselSteps[currentStep].stage}
                      </td>
                      <td className="border px-2 py-1">
                        {(selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "汽油车" ||
                        (selectedTab === "before"
                          ? fieldsBefore.energy
                          : fieldsAfter.energy) === "天然气车"
                          ? gasolineSteps[currentStep].tip
                          : dieselSteps[currentStep].tip}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="flex justify-between">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    关闭
                  </button>
                  <div className="flex space-x-2">
                    {currentStep > 0 && (
                      <button
                        onClick={() =>
                          setCurrentStep((prev) => Math.max(prev - 1, 0))
                        }
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                      >
                        上一步
                      </button>
                    )}
                    {(
                      (selectedTab === "before"
                        ? fieldsBefore.energy
                        : fieldsAfter.energy) === "汽油车"
                        ? currentStep < gasolineSteps.length - 1
                        : currentStep < dieselSteps.length - 1
                    ) ? (
                      <button
                        onClick={() => setCurrentStep((prev) => prev + 1)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        下一步
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowModal(false)}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                      >
                        完成
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
            {modalStatus === "qualified" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">检测合格</h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setModalStatus("normal");
                      setDeviceValueStep("waitOBD");
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    确认
                  </button>
                </div>
              </>
            )}

            {modalStatus === "insertSamplingGunConfirm" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  请插入取样枪
                </h3>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={async () => {
                      if (serialPort) {
                        try {
                          const energy =
                            selectedTab === "before"
                              ? fieldsBefore.energy
                              : fieldsAfter.energy;
                          if (energy === "柴油车") {
                            const writer = serialPort.writable.getWriter();
                            await writer.write(new Uint8Array([0xa8, 0x58]));
                            writer.releaseLock();
                            console.log("发送 A858 到串口设备");
                          }
                          // 发送后倒计时3秒
                          setCountdown(3);
                          setShowModal(false);
                          setModalStatus("prepareHighIdle");
                          setCountdown(10);
                        } catch (error) {
                          console.error("发送 A858 失败:", error);
                        }
                      } else {
                        console.warn("串口未打开，无法发送 A858");
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    按钮确认
                  </button>
                </div>
              </>
            )}

            {modalStatus === "connectionError" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center text-red-600">
                  检查设备是否连接存在异常
                </h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    确认
                  </button>
                </div>
              </>
            )}

            {modalStatus === "prepareHighIdle" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  准备高怠速检测
                </h3>
                {countdown > 0 && (
                  <div className="text-center text-6xl font-bold text-blue-600">
                    {countdown}
                  </div>
                )}
              </>
            )}
            {modalStatus === "highIdleThrottle" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  缓慢将油门加至2500-3500转，并保持转速
                </h3>
                <p className="text-center text-red-600 mb-4">
                  若转速未达2500，提醒转速未达标可能会影响检验结果。
                </p>
                {countdown > 0 && (
                  <div className="text-center text-6xl font-bold text-blue-600">
                    {countdown}
                  </div>
                )}
              </>
            )}
            {modalStatus === "releaseThrottleIdle" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  松掉油门踏板，保持车辆处于怠速状态。
                </h3>
                {countdown > 0 && (
                  <div className="text-center text-6xl font-bold text-blue-600">
                    {countdown}
                  </div>
                )}
              </>
            )}
            {modalStatus === "pullOutSamplingGun" && (
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  拔出取样枪
                </h3>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={async () => {
                      if (serialPort) {
                        try {
                          const writer = serialPort.writable.getWriter();
                          await writer.write(new Uint8Array([0x02]));
                          writer.releaseLock();
                          console.log("发送 0x02 到嵌入式设备");
                        } catch (error) {
                          console.error("发送 0x02 失败:", error);
                        }
                      } else {
                        console.warn("串口未打开，无法发送 0x02");
                      }
                      setShowModal(false);
                      setModalStatus("normal");
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    按钮确认
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectionList;
