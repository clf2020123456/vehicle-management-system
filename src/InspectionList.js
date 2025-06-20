// InspectionList.js
import React, { useState, useEffect, useRef } from "react";
import API_BASE from "./env/apiBase";
import { jsPDF } from "jspdf";
import Chart from "chart.js/auto";

const descriptions = {
  CO: "一氧化碳浓度 (% v/v)",
  HC: "碳氢化合物浓度 (ppm)",
  NO: "氮氧化物浓度 (ppm)",
  CO2: "二氧化碳浓度 (% v/v)",
  O2: "氧气浓度 (% v/v)",
  λ: "空燃比（1 = 理论空燃比）",
};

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

  // 新增：下拉提示显示控制
  const [showDropdown, setShowDropdown] = useState(false);

  // 新增：根据selectedPlate和plateOptions过滤匹配的车牌选项
  const filteredPlateOptions = plateOptions.filter(({ plate }) =>
    plate.toLowerCase().includes(selectedPlate.toLowerCase())
  );

  // 新增：保存打开的串口对象
  const [serialPort, setSerialPort] = useState(null);

  // 新增：reader 和 writer 的引用，避免重复锁定
  const readerRef = useRef(null);
  const writerRef = useRef(null);

  // 新增：组件挂载时释放串口资源，避免刷新后占用
  React.useEffect(() => {
    async function releaseSerialResources() {
      if (serialPort) {
        try {
          if (readerRef.current) {
            try {
              await readerRef.current.cancel();
            } catch (e) {}
            try {
              readerRef.current.releaseLock();
            } catch (e) {}
            readerRef.current = null;
          }
          if (writerRef.current) {
            try {
              writerRef.current.releaseLock();
            } catch (e) {}
            writerRef.current = null;
          }
          await serialPort.close();
          console.log("组件挂载时释放串口资源成功");
          setSerialPort(null);
        } catch (error) {
          console.warn("组件挂载时释放串口资源失败:", error);
        }
      }
    }
    releaseSerialResources();

    // 新增：获取已授权串口列表，尝试关闭并释放资源，避免“已配对”显示
    async function closeAuthorizedPorts() {
      if (!navigator.serial || !navigator.serial.getPorts) return;
      try {
        const ports = await navigator.serial.getPorts();
        for (const port of ports) {
          try {
            if (port.readable) {
              const reader = port.readable.getReader();
              await reader.cancel();
              reader.releaseLock();
            }
            if (port.writable) {
              const writer = port.writable.getWriter();
              writer.releaseLock();
            }
            if (port.readable || port.writable) {
              try {
                await port.close();
                console.log("关闭已授权串口:", port);
              } catch (closeErr) {
                if (closeErr.name === "InvalidStateError") {
                  // 端口已关闭，忽略此错误
                  console.log("串口已关闭，忽略错误:", port);
                } else {
                  throw closeErr;
                }
              }
            }
          } catch (err) {
            console.warn("关闭已授权串口失败:", err);
          }
        }
      } catch (err) {
        console.warn("获取已授权串口失败:", err);
      }
    }
    closeAuthorizedPorts();
  }, []);

  // 新增：获取 reader
  function getReader() {
    if (readerRef.current) return readerRef.current;
    if (!serialPort || !serialPort.readable) return null;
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
    if (writerRef.current && !writerRef.current.locked)
      return writerRef.current;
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

  // 新增：AI诊断相关状态
  const [highInputs, setHighInputs] = useState({
    CO: "",
    HC: "",
    NO: "",
    CO2: "",
    O2: "",
    λ: "",
  });
  const [lowInputs, setLowInputs] = useState({
    CO: "",
    HC: "",
    NO: "",
    CO2: "",
    O2: "",
    λ: "",
  });
  const [result, setResult] = useState("");
  const [repairLevelDetails, setRepairLevelDetails] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(false);

  // 新增：是否点击开始检测按钮状态
  const [hasStartedDetection, setHasStartedDetection] = useState(false);

  // 新增：提交检测数据并生成报告函数
  const handleSubmitDiagnosis = async () => {
    if (!selectedPlate) {
      alert("请选择车牌号后再发送");
      return;
    }
    setLoading(true);
    setDownloading(true); // 新增：开始请求时设置下载和结果加载状态为true
    try {
      // 构造检测数据对象，字段名与后端 detectionData 数组字段对应
      const detectionData = {
        highCO: highInputs.CO ? Number(highInputs.CO) : null,
        highHC: highInputs.HC ? Number(highInputs.HC) : null,
        highNO: highInputs.NO ? Number(highInputs.NO) : null,
        highCO2: highInputs.CO2 ? Number(highInputs.CO2) : null,
        highO2: highInputs.O2 ? Number(highInputs.O2) : null,
        highLambda: highInputs.λ ? Number(highInputs.λ) : null,
        lowCO: lowInputs.CO ? Number(lowInputs.CO) : null,
        lowHC: lowInputs.HC ? Number(lowInputs.HC) : null,
        lowNO: lowInputs.NO ? Number(lowInputs.NO) : null,
        lowCO2: lowInputs.CO2 ? Number(lowInputs.CO2) : null,
        lowO2: lowInputs.O2 ? Number(lowInputs.O2) : null,
        lowLambda: lowInputs.λ ? Number(lowInputs.λ) : null,
      };

      console.log("发送到 /api/evaluate-and-generate-pdf 的数据:", {
        plate: selectedPlate,
        highSpeedInputs: highInputs,
        lowSpeedInputs: lowInputs,
        detectionData: detectionData,
        userId: localStorage.getItem("loginUser"), // 如果有用户ID，可以传递
      });

      // 新增：使用 AbortController 实现请求超时控制，避免长时间等待
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 1000000);

      let response;
      try {
        response = await API_BASE.post(
          "/api/evaluate-and-generate-pdf",
          {
            plate: selectedPlate,
            highSpeedInputs: highInputs,
            lowSpeedInputs: lowInputs,
            detectionData: detectionData,
            userId: localStorage.getItem("loginUser"), // 如果有用户ID，可以传递
          },
          { signal: controller.signal }
        );
      } catch (error) {
        if (error.name === "CanceledError" || error.name === "AbortError") {
          setResult("请求超时，请稍后重试");
          setLoading(false);
          setDownloading(false);
          return;
        }
        throw error;
      } finally {
        clearTimeout(timeoutId);
      }

      const data = response.data;

      if (data.aiExplanation) {
        setResult(data.aiExplanation.replace(/\*/g, ""));
      } else if (data.results?.length) {
        setResult(data.results[0].fault.replace(/^\d+\./, ""));
      } else if (data.message) {
        setResult(data.message);
      } else {
        setResult("网络信号📶不好，请换个环境再试试");
      }

      // 新增：调用后端接口发送消息到 RabbitMQ
      try {
        const data = response.data;

        // 获取原始 DeepSeek 回复
        const explanation = data.aiExplanation || "";

        // 去掉换行、空格
        const cleanedExplanation = explanation.replace(/\s+/g, " ").trim();

        // 简化版本用于 UI 展示
        const faultDescription =
          cleanedExplanation.replace(/\*/g, "") ||
          data.results?.[0]?.fault?.replace(/^\d+\./, "") ||
          data.message ||
          "网络信号📶不好，请换个环境再试试";

        setResult(faultDescription);

        const testMessage = {
          ENTID: repairLevelDetails?.enterpriseRegNo || "", // 企业编码
          ENTNAME: repairLevelDetails?.enterpriseName || "", // 企业名称
          CHEPZT: (() => {
            const prefixMap = {
              转: 42,
              新: 15, // ✅ 新疆
              架: 44,
              注: 45,
              晋: 2,
              京: 4,
              津: 5,
              冀: 6,
              蒙: 7,
              黑: 8,
              吉: 9,
              辽: 10,
              陕: 11,
              甘: 12,
              宁: 13,
              青: 14,
              川: 16,
              渝: 17,
              藏: 18,
              桂: 21,
              粤: 22,
              琼: 23,
              豫: 24,
              鄂: 25,
              湘: 26,
              闽: 27,
              赣: 28,
              沪: 29,
              浙: 30,
              皖: 31,
              苏: 32,
              鲁: 33,
              贵: 39,
              云: 41,
            };
            const prefix = selectedPlate ? selectedPlate.charAt(0) : "";
            return prefixMap[prefix] || 0;
          })(), // 车牌字头代码
          CHEPHM: selectedPlate ? selectedPlate.slice(1) : "", // 车牌号码
          CHEZXM: repairLevelDetails?.ownerName || "", // 车主姓名
          CHEZLXFS: repairLevelDetails?.ownerContact || "", // 车主联系方式
          CHEPYS: (() => {
            const colorMap = {
              蓝牌: 1,
              白牌: 4,
              黑牌: 3,
              黄绿: 6,
              绿渐: 97,
              其他: 9,
            };
            return colorMap[repairLevelDetails?.plateColor?.trim()] || 96;
          })(), // 车牌颜色代码
          RANLLX: (() => {
            const fuelMap = {
              汽油车: "A",
              柴油车: "B",
              天然气车: "E",
            };
            return fuelMap[repairLevelDetails?.energyType?.trim()] || "Z"; // 默认Z代表其他
          })(), // 燃料类型
          JIANSCHJ: (() => {
            const now = new Date();
            const pad = (n) => n.toString().padStart(2, "0");
            const year = now.getFullYear();
            const month = pad(now.getMonth() + 1);
            const day = pad(now.getDate());
            const hours = pad(now.getHours());
            const minutes = pad(now.getMinutes());
            const seconds = pad(now.getSeconds());
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
          })(),
          // 检测时间（格式：yyyy-MM-dd HH:mm:ss）
          DENGJSHJ: (() => {
            const date = new Date(repairLevelDetails?.createdAt || new Date());
            const pad = (n) => n.toString().padStart(2, "0");
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
              date.getDate()
            )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
              date.getSeconds()
            )}`;
          })(), // 登记时间
          GZHMSH: explanation?.replace(/\s+/g, " ").trim() || "", // AI诊断原文（去除换行空格） // 故障描述（来自 AI）

          ZHILQGDSCO: highInputs.CO ? Number(highInputs.CO) : null, // 治理前高怠速CO
          ZHILQGDSHC: highInputs.HC ? Number(highInputs.HC) : null, // 治理前高怠速HC
          ZHILQGDSNO: highInputs.NO ? Number(highInputs.NO) : null, // 治理前高怠速NO
          ZHILQGDSCO2: highInputs.CO2 ? Number(highInputs.CO2) : null, // 治理前高怠速CO2
          ZHILQGDSO2: highInputs.O2 ? Number(highInputs.O2) : null, // 治理前高怠速O2
          ZHILQGDSLMD: highInputs.λ ? Number(highInputs.λ) : null, // 治理前高怠速λ

          ZHILQDDSCO: lowInputs.CO ? Number(lowInputs.CO) : null, // 治理前低怠速CO
          ZHILQDDSHC: lowInputs.HC ? Number(lowInputs.HC) : null, // 治理前低怠速HC
          ZHILQDDSNO: lowInputs.NO ? Number(lowInputs.NO) : null, // 治理前低怠速NO
          ZHILQDDSCO2: lowInputs.CO2 ? Number(lowInputs.CO2) : null, // 治理前低怠速CO2
          ZHILQDDSO2: lowInputs.O2 ? Number(lowInputs.O2) : null, // 治理前低怠速O2
          ZHILQDDSLMD: lowInputs.λ ? Number(lowInputs.λ) : null, // 治理前低怠速λ

          ZHILQDYHHW: highInputs.NO ? Number(highInputs.NO) : null, // 治理前氮氧化合物（示例数据）
          ZHILQCYCYD: lowInputs.CO ? Number(lowInputs.CO) : null, // 治理前柴油车烟度（示例数据）
          ZHILQFDJLQYWD: highInputs.HC ? Number(highInputs.HC) : null, // 治理前发动机冷却液温度（示例数据）

          ZHILHGDSCO: highInputs.CO ? Number(highInputs.CO) : null, // 治理后高怠速CO
          ZHILHGDSHC: highInputs.HC ? Number(highInputs.HC) : null, // 治理后高怠速HC
          ZHILHGDSNO: highInputs.NO ? Number(highInputs.NO) : null, // 治理后高怠速NO
          ZHILHGDSCO2: highInputs.CO2 ? Number(highInputs.CO2) : null, // 治理后高怠速CO2
          ZHILHGDSO2: highInputs.O2 ? Number(highInputs.O2) : null, // 治理后高怠速O2
          ZHILHGDSLMD: highInputs.λ ? Number(highInputs.λ) : null, // 治理后高怠速λ

          ZHILHDDSCO: lowInputs.CO ? Number(lowInputs.CO) : null, // 治理后低怠速CO
          ZHILHDDSHC: lowInputs.HC ? Number(lowInputs.HC) : null, // 治理后低怠速HC
          ZHILHDDSNO: lowInputs.NO ? Number(lowInputs.NO) : null, // 治理后低怠速NO
          ZHILHDDSCO2: lowInputs.CO2 ? Number(lowInputs.CO2) : null, // 治理后低怠速CO2
          ZHILHDDSO2: lowInputs.O2 ? Number(lowInputs.O2) : null, // 治理后低怠速O2
          ZHILHDDSLMD: lowInputs.λ ? Number(lowInputs.λ) : null, // 治理后低怠速λ

          ZHILHDYHHW: highInputs.NO ? Number(highInputs.NO) : null, // 治理后氮氧化合物（示例数据）
          ZHILHCYCYD: lowInputs.HC ? Number(lowInputs.HC) : null, // 治理后柴油车烟度（示例数据）
          ZHILHFDJLQYWD: highInputs.CO2 ? Number(highInputs.CO2) : null, // 治理后发动机冷却液温度（示例数据）
        };

        console.log("🟢 发送到 RabbitMQ 的消息:", testMessage);

        await API_BASE.post("/api/send-rabbitmq-message", testMessage);
        console.log("✅ 测试消息已成功发送");
      } catch (err) {
        console.error("❌ 发送测试消息失败:", err);

        if (
          err.message?.includes(
            "Socket closed abruptly during opening handshake"
          )
        ) {
          console.error(
            "发送失败：RabbitMQ 连接异常。请稍后重试，无需刷新页面。"
          );
        } else {
          console.error("发送失败，请检查网络或联系管理员。");
        }
      }

      // 新增：使用 jsPDF 在前端生成 PDF 并上传到后端保存
      try {
        const { jsPDF } = await import("jspdf");

        // 动态创建canvas绘制雷达图
        const createRadarChart = (data, title) => {
          return new Promise((resolve, reject) => {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = 300;
              canvas.height = 300;
              const ctx = canvas.getContext("2d");

              const chart = new Chart(ctx, {
                type: "radar",
                data: {
                  labels: Object.keys(data).map(
                    (key) => `${key} (${descriptions[key]})`
                  ),
                  datasets: [
                    {
                      label: title,
                      data: Object.values(data).map((v) =>
                        v === "" ? 0 : Number(v)
                      ),
                      fill: true,
                      backgroundColor: "rgba(54, 162, 235, 0.2)",
                      borderColor: "rgb(54, 162, 235)",
                      pointBackgroundColor: "rgb(54, 162, 235)",
                      pointBorderColor: "#fff",
                      pointHoverBackgroundColor: "#fff",
                      pointHoverBorderColor: "rgb(54, 162, 235)",
                    },
                  ],
                },
                options: {
                  scales: {
                    r: {
                      angleLines: { display: true },
                      suggestedMin: 0,
                      suggestedMax: 10,
                      ticks: { stepSize: 1 },
                    },
                  },
                  plugins: {
                    title: {
                      display: true,
                      text: title,
                      font: { size: 16 },
                    },
                    legend: { display: false },
                  },
                  responsive: false,
                  animation: false,
                },
              });

              setTimeout(() => {
                try {
                  resolve(canvas.toDataURL("image/png"));
                } catch (err) {
                  reject(err);
                } finally {
                  chart.destroy();
                }
              }, 500);
            } catch (err) {
              reject(err);
            }
          });
        };

        const doc = new jsPDF();

        // 添加中文字体支持
        const fontUrl = "/assets/fonts/NotoSansSC-VariableFont_wght.ttf";
        const fontName = "NotoSansSC";

        // 读取字体文件为base64
        const fetchFont = async () => {
          const response = await fetch(fontUrl);
          const buffer = await response.arrayBuffer();
          const base64String = btoa(
            new Uint8Array(buffer).reduce(
              (data, byte) => data + String.fromCharCode(byte),
              ""
            )
          );
          return base64String;
        };

        const fontBase64 = await fetchFont();

        doc.addFileToVFS("NotoSansSC.ttf", fontBase64);
        doc.addFont("NotoSansSC.ttf", fontName, "normal");
        doc.setFont(fontName);

        let y = 10;
        const pageHeight = doc.internal.pageSize.height || 297;
        const marginBottom = 20;

        doc.setFontSize(18);
        doc.text("AI 车辆诊断报告", 10, y);
        y += 12;

        doc.setFontSize(12);
        doc.text(`车牌号: ${selectedPlate || "未选择"}`, 10, y);
        y += 8;

        // 生成高怠速雷达图
        const highRadarImg = await createRadarChart(highInputs, "高怠速输入");
        if (y + 90 > pageHeight - marginBottom) {
          doc.addPage();
          y = 10;
        }
        doc.addImage(highRadarImg, "PNG", 10, y, 90, 90);
        y += 95;

        // 生成低怠速雷达图
        const lowRadarImg = await createRadarChart(lowInputs, "低怠速输入");
        if (y + 90 > pageHeight - marginBottom) {
          doc.addPage();
          y = 10;
        }
        doc.addImage(lowRadarImg, "PNG", 10, y, 90, 90);
        y += 95;

        if (y > pageHeight - marginBottom) {
          doc.addPage();
          y = 10;
        }
        doc.setFontSize(14);
        doc.text("AI 诊断结果：", 10, y);
        y += 8;
        doc.setFontSize(12);

        const explanation = data.aiExplanation?.replace(/\*/g, "") || "——";
        const lines = doc.splitTextToSize(explanation, 180);

        lines.forEach((line) => {
          if (y > pageHeight - marginBottom) {
            doc.addPage();
            y = 10;
          }
          doc.text(line, 14, y);
          y += 7;
        });

        // 生成 PDF 的 Base64 字符串
        const pdfDataUri = doc.output("datauristring");
        const now = new Date();
        const timestamp = now.toISOString().replace(/[-:T]/g, "").slice(0, 14); // "20250607_020945"
        const filename = `diagnosis_${
          selectedPlate || "unknown"
        }_${timestamp}.pdf`;
        const createdAt = now.toISOString();
        const base64PDF = pdfDataUri.split(",")[1];

        // 发送到后端保存
        const saveResult = await API_BASE.post("/api/ai-chat-diagnosis-pdf", {
          userId: localStorage.getItem("loginUser"),
          pdfContent: base64PDF,
          plate: selectedPlate,
          filename,
          createdAt,
        });

        if (saveResult.data?.success) {
          console.log("✅ PDF已成功保存到服务器：" + saveResult.data.pdfPath);
        } else {
          console.error(
            "❌ PDF保存失败：" + (saveResult.data?.message || "未知错误")
          );
        }
      } catch (err) {
        console.error("❌ PDF 生成或保存失败，请重试");
        console.error("PDF生成或保存错误:", err);
      }

      // 可以根据需要使用 data.pdfId 进行后续操作
    } catch (error) {
      console.error("Error:", error);
      setResult("网络信号不佳，请检查您的网络连接后重试。");
    } finally {
      setLoading(false);
      setDownloading(false); // 新增：请求结束后关闭下载和结果加载状态
    }
  };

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
    if (modalStatus === "selfCheckMode") {
      if (selfCheckCountdown > 0) {
        const timer = setInterval(() => {
          setSelfCheckCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        return () => clearInterval(timer);
      } else if (selfCheckCountdown === 0) {
        // ✅ 倒计时为0时，自动进入“准备高怠速检测”状态
        setModalStatus("prepareHighIdle");
        setCountdown(10); // 开启10秒倒计时
      }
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

          setShowModal(true);
          return;
        }
        let gotResponse = false;

        const timeoutId = setTimeout(() => {
          console.warn("监听超时：未收到 A1005F 或 A1FF60");

          setShowModal(true);
          releaseReader();
        }, 5000);

        while (true) {
          if (!reader) {
            console.error("读取器已释放或不存在，停止读取");
            break;
          }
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

          setShowModal(true);
          return;
        }
        let gotA060 = false;
        let timerResolved = false;

        // a. 等待A060回包
        const waitForA060 = async () => {
          while (true) {
            if (!reader) {
              console.error("读取器已释放或不存在，停止读取");
              break;
            }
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

          setShowModal(true);
        }
      } catch (err) {
        console.error("实时检测或校准流程出错", err);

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
          if (!reader) {
            console.error("读取器已释放或不存在，停止读取");
            break;
          }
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
      }
    } else {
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
        setHighInputs({
          CO: averageData.CO.toFixed(2),
          HC: averageData.HC.toFixed(2),
          NO: averageData.NO.toFixed(2),
          CO2: averageData.CO2.toFixed(2),
          O2: averageData.O2.toFixed(2),
          λ: averageData.lambda.toFixed(2),
        });
        console.log("保存高怠速所有组数据:", allParsedData);
      } else if (whichPhase === "lowIdle") {
        setLowIdleData(averageData);
        setLowIdleAllData(allParsedData);
        setLowInputs({
          CO: averageData.CO.toFixed(2),
          HC: averageData.HC.toFixed(2),
          NO: averageData.NO.toFixed(2),
          CO2: averageData.CO2.toFixed(2),
          O2: averageData.O2.toFixed(2),
          λ: averageData.lambda.toFixed(2),
        });
        console.log("保存低怠速所有组数据:", allParsedData);
      }
      console.log(`采集到${whichPhase}数据平均值`, averageData);
    }

    writer.releaseLock();
    releaseReader();
  };

  // 新增：监听高怠速和低怠速平均值，均准备好后调用 handleSubmitDiagnosis
  React.useEffect(() => {
    console.log("useEffect 监听高怠速和低怠速数据变化", {
      highIdleData,
      lowIdleData,
    });
    if (
      highIdleData &&
      lowIdleData &&
      Object.values(highIdleData).every(
        (v) => v !== null && v !== undefined && !Number.isNaN(v)
      ) &&
      Object.values(lowIdleData).every(
        (v) => v !== null && v !== undefined && !Number.isNaN(v)
      )
    ) {
      handleSubmitDiagnosis();
    }
  }, [highIdleData, lowIdleData]);

  // 新增：定时轮询后端最新AI诊断结果，刷新显示
  React.useEffect(() => {
    if (!selectedPlate) return;

    const intervalId = setInterval(async () => {
      try {
        const response = await API_BASE.get("/api/latest-ai-diagnosis");
        if (response.data && response.data.success && response.data.data) {
          const latestResult = response.data.data;
          if (latestResult && latestResult !== result) {
            setResult(latestResult);
          }
        }
      } catch (error) {
        console.error("轮询最新AI诊断结果失败:", error);
      }
    }, 1000); // 每1秒轮询一次，可根据需求调整

    return () => clearInterval(intervalId);
  }, [selectedPlate, result]);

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
        <div className="bg-white shadow-md rounded-lg p-10 w-[480px] max-h-[80vh] overflow-y-auto">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-8">
            检测信息
          </h2>
          {/* 选择车牌，改为输入框+下拉提示 */}
          <div className="mb-6 flex flex-col items-center justify-center relative w-72 mx-auto">
            <label
              className="text-gray-700 text-base font-medium mb-1 self-center text-center w-full"
              htmlFor="plate-input"
              style={{ whiteSpace: "nowrap" }}
            >
              选择车牌
            </label>
            <input
              id="plate-input"
              type="text"
              value={selectedPlate}
              onChange={(e) => {
                const value = e.target.value.trim();
                setSelectedPlate(value);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => {
                // 延迟关闭下拉，防止点击选项时被关闭
                setTimeout(() => setShowDropdown(false), 200);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
              autoComplete="off"
              placeholder="输入车牌号关键字"
            />
            {showDropdown && filteredPlateOptions.length > 0 && (
              <ul className="absolute z-10 top-full left-0 right-0 max-h-48 overflow-y-auto border border-gray-300 bg-white rounded-b-lg shadow-md">
                {filteredPlateOptions.map(({ plate, plateColor }, index) => (
                  <li
                    key={`${plate}-${plateColor}-${index}`}
                    className="px-4 py-2 cursor-pointer hover:bg-blue-100"
                    onMouseDown={() => {
                      setSelectedPlate(plate);
                      setShowDropdown(false);
                      // 触发handlePlateChange逻辑
                      handlePlateChange({ target: { value: plate } });
                    }}
                  >
                    {plate} {plateColor ? `(${plateColor})` : ""}
                  </li>
                ))}
              </ul>
            )}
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
          <div className="flex flex-col space-y-4 mt-8">
            <button
              onClick={async () => {
                try {
                  // 设置开始检测状态为true
                  setHasStartedDetection(true);

                  // 如果已有打开的串口，先关闭并释放资源
                  if (serialPort) {
                    try {
                      await releaseReader();
                      await releaseWriter();
                      await serialPort.close();
                      console.log("已关闭之前打开的串口");
                    } catch (closeError) {
                      console.warn("关闭之前串口失败:", closeError);
                    }
                    setSerialPort(null);
                  }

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
                  const errorMessage = error?.message || "未知错误";
                  let userMessage = "串口选择或打开失败。";

                  if (errorMessage.includes("NotFoundError")) {
                    userMessage += " 未检测到串口设备，请确认设备已连接。";
                  } else if (errorMessage.includes("SecurityError")) {
                    userMessage += " 权限被拒绝，请允许浏览器访问串口设备。";
                  } else if (errorMessage.includes("NetworkError")) {
                    userMessage +=
                      " 设备可能被占用或连接异常，请关闭其他占用程序后重试。";
                  } else if (errorMessage.includes("InvalidStateError")) {
                    userMessage += " 串口设备状态无效，可能已被占用。";
                  } else if (
                    errorMessage.includes(
                      "Failed to execute 'open' on 'SerialPort': Failed to open serial port"
                    )
                  ) {
                    userMessage +=
                      " 无法打开串口，可能原因包括：设备未连接、被其他程序占用、权限不足或波特率设置不正确。请确认设备连接正常，关闭占用串口的程序，允许浏览器权限，并检查波特率设置。";
                  } else {
                    userMessage += ` 错误信息：${errorMessage}`;
                  }

                  alert(userMessage);
                }
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 flex-shrink-0"
            >
              开始检测
            </button>
            <button
              onClick={async () => {
                if (!result || downloading) return;
                setDownloading(true);
                try {
                  let jsPDF;
                  try {
                    jsPDF = (await import("jspdf")).jsPDF;
                  } catch (e) {
                    alert("未检测到 jsPDF 依赖，请先安装：npm install jspdf");
                    setDownloading(false);
                    return;
                  }

                  // 动态创建canvas绘制雷达图
                  const createRadarChart = (data, title) => {
                    return new Promise((resolve, reject) => {
                      try {
                        const canvas = document.createElement("canvas");
                        canvas.width = 300;
                        canvas.height = 300;
                        const ctx = canvas.getContext("2d");

                        const chart = new Chart(ctx, {
                          type: "radar",
                          data: {
                            labels: Object.keys(data).map(
                              (key) => `${key} (${descriptions[key]})`
                            ),
                            datasets: [
                              {
                                label: title,
                                data: Object.values(data).map((v) =>
                                  v === "" ? 0 : Number(v)
                                ),
                                fill: true,
                                backgroundColor: "rgba(54, 162, 235, 0.2)",
                                borderColor: "rgb(54, 162, 235)",
                                pointBackgroundColor: "rgb(54, 162, 235)",
                                pointBorderColor: "#fff",
                                pointHoverBackgroundColor: "#fff",
                                pointHoverBorderColor: "rgb(54, 162, 235)",
                              },
                            ],
                          },
                          options: {
                            scales: {
                              r: {
                                angleLines: { display: true },
                                suggestedMin: 0,
                                suggestedMax: 10,
                                ticks: { stepSize: 1 },
                              },
                            },
                            plugins: {
                              title: {
                                display: true,
                                text: title,
                                font: { size: 16 },
                              },
                              legend: { display: false },
                            },
                            responsive: false,
                            animation: false,
                          },
                        });

                        // 等待图表绘制完成
                        setTimeout(() => {
                          try {
                            resolve(canvas.toDataURL("image/png"));
                          } catch (err) {
                            reject(err);
                          } finally {
                            chart.destroy();
                          }
                        }, 500);
                      } catch (err) {
                        reject(err);
                      }
                    });
                  };

                  const doc = new jsPDF();

                  // 添加中文字体支持
                  const fontUrl =
                    "/assets/fonts/NotoSansSC-VariableFont_wght.ttf";
                  const fontName = "NotoSansSC";

                  // 读取字体文件为base64，缓存结果避免重复请求
                  let cachedFontBase64 = null;
                  const fetchFont = async () => {
                    if (cachedFontBase64) return cachedFontBase64;
                    const response = await fetch(fontUrl);
                    const buffer = await response.arrayBuffer();
                    const base64String = btoa(
                      new Uint8Array(buffer).reduce(
                        (data, byte) => data + String.fromCharCode(byte),
                        ""
                      )
                    );
                    cachedFontBase64 = base64String;
                    return base64String;
                  };

                  const fontBase64 = await fetchFont();

                  doc.addFileToVFS("NotoSansSC.ttf", fontBase64);
                  doc.addFont("NotoSansSC.ttf", fontName, "normal");
                  doc.setFont(fontName);

                  let y = 10;
                  const pageHeight = doc.internal.pageSize.height || 297;
                  const marginBottom = 20;

                  doc.setFontSize(18);
                  doc.text("AI 车辆诊断报告", 10, y);
                  y += 12;

                  doc.setFontSize(12);
                  doc.text(`车牌号: ${selectedPlate || "未选择"}`, 10, y);
                  y += 8;

                  // 生成高怠速雷达图
                  const highRadarImg = await createRadarChart(
                    highInputs,
                    "高怠速输入"
                  );
                  if (y + 90 > pageHeight - marginBottom) {
                    doc.addPage();
                    y = 10;
                  }
                  doc.addImage(highRadarImg, "PNG", 10, y, 90, 90);
                  y += 95;

                  // 生成低怠速雷达图
                  const lowRadarImg = await createRadarChart(
                    lowInputs,
                    "低怠速输入"
                  );
                  if (y + 90 > pageHeight - marginBottom) {
                    doc.addPage();
                    y = 10;
                  }
                  doc.addImage(lowRadarImg, "PNG", 10, y, 90, 90);
                  y += 95;

                  if (y > pageHeight - marginBottom) {
                    doc.addPage();
                    y = 10;
                  }
                  doc.setFontSize(14);
                  doc.text("AI 诊断结果：", 10, y);
                  y += 8;
                  doc.setFontSize(12);
                  const lines = doc.splitTextToSize(result || "——", 180);
                  lines.forEach((line) => {
                    if (y > pageHeight - marginBottom) {
                      doc.addPage();
                      y = 10;
                    }
                    doc.text(line, 14, y);
                    y += 7;
                  });

                  // 新增：将PDF内容发送到后端保存
                  const pdfBase64 = doc.output("datauristring").split(",")[1];
                  try {
                    await API_BASE.post("/api/ai-chat-diagnosis-pdf", {
                      userId: localStorage.getItem("loginUser"), // 如果有用户ID，可以传递
                      pdfContent: pdfBase64,
                    });
                    console.log("PDF内容已成功发送到后端保存");
                  } catch (err) {
                    console.error("发送PDF内容到后端失败:", err);
                  }

                  doc.save(
                    `AI诊断报告_${selectedPlate || "未选择"}_${new Date()
                      .toLocaleDateString()
                      .replace(/\//g, "-")}.pdf`
                  );
                } catch (err) {
                  alert("PDF 生成失败，请重试");
                  console.error("PDF生成错误:", err);
                } finally {
                  setDownloading(false);
                }
              }}
              className={`px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-medium transition-all duration-200 ${
                !result || downloading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={!result || downloading}
            >
              {loading || downloading ? (
                <span className="inline-flex items-center space-x-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                  <span>生成中...</span>
                </span>
              ) : (
                "下载PDF诊断结果"
              )}
            </button>
            <button
              onClick={() =>
                window.history.length > 1
                  ? window.history.back()
                  : (window.location.href = "/")
              }
              className="px-8 py-3 bg-white border border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200 flex-shrink-0"
            >
              返回
            </button>
            <div className="flex items-center space-x-4 flex-grow">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-gray-700 w-64 min-h-[160px] max-h-[800px] overflow-y-auto flex-grow">
                <pre className="whitespace-pre-wrap text-base font-medium m-0">
                  AI 诊断结果：
                  {loading ? (
                    <span className="text-blue-600 animate-pulse">
                      加载中，预计需要 25-50 秒，请耐心等待...
                    </span>
                  ) : hasStartedDetection ? (
                    result || "——"
                  ) : (
                    <span className="text-gray-400">
                      请点击“开始检测”按钮以显示诊断结果
                    </span>
                  )}
                </pre>
              </div>
            </div>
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
                  正在预热状态请稍等2分钟...
                </h3>
                <div className="flex justify-center mb-4">
                  <svg
                    className="animate-spin h-10 w-10 text-blue-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                </div>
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
                  自检模式已经结束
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
                        }
                      } catch (err) {
                        console.error("实时检测或校准流程出错", err);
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

                        return;
                      }

                      // 辅助函数：发送数据并等待接收特定字节

                      async function sendAndWaitForResponse(writer, sendByte) {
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
                            setCountdown(0);

                            resolve(null);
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
                                    } else if (
                                      (sendByte === 0x14 &&
                                        (byte === 0x48 || byte === 0x57)) ||
                                      byte === 0x06
                                    ) {
                                      console.log(
                                        `串口收到特殊字节 ${
                                          byte === 0x06
                                            ? "0x06"
                                            : byte === 0x48
                                            ? "0x48"
                                            : "0x57"
                                        }`
                                      );
                                      received = true;
                                      clearTimeout(timeoutId);
                                      resolve(byte); // 返回正常的响应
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

                        // 1. 发送 0x14，等待 0x48 或 0x57，
                        const writer = await getWriter();
                        let responseByte = await sendAndWaitForResponse(
                          writer,
                          0x14
                        );

                        let retryCount = 0;
                        const maxRetries = 1000; // 最多重试 10 次

                        while (
                          (responseByte === 0x48 || responseByte === null) &&
                          retryCount < maxRetries
                        ) {
                          retryCount++;
                          setModalStatus("preheating"); // 弹“预热中”
                          setShowModal(true);

                          await new Promise((r) => setTimeout(r, 250));

                          const newWriter = await getWriter();
                          if (
                            !newWriter ||
                            typeof newWriter.write !== "function"
                          ) {
                            throw new Error("获取 writer 失败");
                          }
                          responseByte = await sendAndWaitForResponse(
                            newWriter,
                            0x14
                          ); // ⭐
                        }

                        /* ---------- 关键新增：若未拿到 0x57，直接退出 ---------- */
                        if (responseByte !== 0x57) {
                          // 仍旧是 0x48 或超时
                          //   setModalStatus("preheatFailed"); // 弹“预热失败”
                          setShowModal(true);
                          await releaseReader();
                          releaseWriter();
                          return; // ❌ 后面的 0x0E/0x01/0x03 不会执行
                        }
                        /* ---------- 真正拿到 0x57，继续后续步骤 ---------- */

                        releaseWriter(); // 先把刚才的 writer 释放

                        // 2. 发送 0x0E
                        const w2 = await getWriter();
                        await sendAndWaitForResponse(w2, 0x0e); // ⭐ 传 writer
                        releaseWriter();

                        // 3. 发送 0x01
                        const w3 = await getWriter();
                        await sendAndWaitForResponse(w3, 0x01); // ⭐ 传 writer
                        releaseWriter();

                        // 4. 发送 0x03
                        const w4 = await getWriter();
                        await w4.write(Uint8Array.of(0x03));
                        releaseWriter();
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
                          // 发送后倒计时10秒，去掉多余的3秒倒计时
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
