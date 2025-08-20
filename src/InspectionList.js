/**
 * InspectionList 组件
 * 主要功能：
 * - 管理尾气检测诊断的整个流程和状态
 * - 处理车牌选择、检测数据采集、AI诊断结果展示
 * - 控制串口通信，发送和接收检测命令及数据
 * - 生成并下载尾气检测诊断报告 PDF
 * - 管理检测各阶段的倒计时和状态切换
 * - 处理柴油车和非柴油车的不同检测流程
 *
 * 主要函数说明：
 * - handleDeviceZeroing: 发送调零命令到串口设备，处理响应
 * - handleClosePump: 发送关泵命令并重置检测状态
 * - resetAll: 重置所有检测相关状态和数据
 * - handleSubmitDiagnosis: 提交检测数据到后端，获取AI诊断结果并生成报告
 * - handleDieselStartDetection: 柴油检测开始，发送启动命令并监听串口响应
 * - handleCalibrateDevice: 设备校准，发送校准命令并监听反馈
 * - fetchInspectionDataAndSave: 读取串口数据，解析并保存检测数据
 * - getIdleCheckResult: 根据检测数据判断是否合格及不合格原因
 * - generateExhaustReportPdf: 生成尾气检测诊断报告PDF文件
 * - isSelfCheckQualified: 判断自检数据是否合格
 * - getSelfCheckIssues: 获取自检不合格的具体原因
 * - handlePlateChange: 处理车牌输入变化，更新相关字段
 * - handleTabChange: 切换治理前后检测标签页
 */
import React, { useState, useEffect, useRef } from "react";
import API_BASE, { WS_BASE_URL } from "./env/apiBase";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import { createRadarChart } from "./utils/chartUtils";
import Chart from "chart.js/auto";
import notoFont from "../src/fonts/NotoSansSC-VariableFont_wght.ttf";

import {
  descriptions,
  defaultFields,
  parseInspectionData,
} from "./constants/inspectionConstants";

import { useNavigate } from "react-router-dom";
import DieselMeasurementCompletePanel from "./components/DieselMeasurementCompletePanel";
import DieselDetectionPreparationPanel from "./components/DieselPreCheckPanel/DieselDetectionPreparationPanel";
import DieselStandardCompletePanel from "./components/DieselPreCheckPanel/DieselStandardCompletePanel";

const InspectionList = () => {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState("before");
  const [plateOptions, setPlateOptions] = useState([]);
  const [selectedPlate, setSelectedPlate] = useState("");
  const [fieldsBefore, setFieldsBefore] = useState({ ...defaultFields });
  const [fieldsAfter, setFieldsAfter] = useState({ ...defaultFields });
  const [highIdleData, setHighIdleData] = useState(null); // 高怠速数据（平均值）
  const [lowIdleData, setLowIdleData] = useState(null); // 低怠速数据（平均值）
  const [highIdleDataReady, setHighIdleDataReady] = useState(false); // 高怠速数据采集完成标志
  const [lowIdleDataReady, setLowIdleDataReady] = useState(false); // 低怠速数据采集完成标志
  const [highIdleAllData, setHighIdleAllData] = useState([]); // 高怠速所有组数据
  const [lowIdleAllData, setLowIdleAllData] = useState([]); // 低怠速所有组数据
  const [phase, setPhase] = useState("highIdle");
  const [deviceValueStep, setDeviceValueStep] = useState(""); // "", "viewing", "waitOBD"
  const [deviceValueCountdown, setDeviceValueCountdown] = useState(0);
  const [blowCountdown, setBlowCountdown] = useState(10);
  const [startedDetection, setStartedDetection] = useState(false);
  const [afterDetectionCountdown, setAfterDetectionCountdown] = useState(60);
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 新增：保存上一个modalStatus
  const [previousModalStatus, setPreviousModalStatus] = useState(null);

  // 新增：dieselStandardComplete倒计时状态
  const [dieselCompleteCountdown, setDieselCompleteCountdown] = useState(15);
  useEffect(() => {
    if (dieselCompleteCountdown > 0) {
      const timer = setTimeout(
        () => setDieselCompleteCountdown(dieselCompleteCountdown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [dieselCompleteCountdown]);
  const [selfInspectData, setSelfInspectData] = useState({
    CO: "--",
    HC: "--",
    NO: "--",
    CO2: "--",
    O2: "--",
    λ: "--",
  });

  // 新增：检测类型状态，"smoke"或"nox"
  const [detectionType, setDetectionType] = useState(null);

  // 新增：是否处于“油门踩到底”阶段，true为踩到底，false为松开油门
  const [isThrottleDownPhase, setIsThrottleDownPhase] = useState(true);

  const [smokeKValues, setSmokeKValues] = useState([null, null, null]);

  const handleDeviceZeroing = async () => {
    if (serialPort) {
      try {
        const writer = serialPort.writable.getWriter();
        await writer.write(new Uint8Array([0x0e]));
        writer.releaseLock();

        // ✅ 延迟 1 秒再切换页面状态
        setTimeout(() => {
          setModalStatus("pumpOpening");
        }, 1000);

        // 异步读取响应，不影响页面状态切换
        const reader = serialPort.readable.getReader();
        const { value, done } = await reader.read();
        reader.releaseLock();

        if (value && value[0] === 0x06) {
          console.log("调零命令确认：收到 ACK (0x06)");
        } else if (value && value[0] === 0x15) {
          console.warn("仪器拒绝调零，当前流程中（收到 NAK 0x15）");
        } else {
          console.warn("收到未知响应:", value);
        }
      } catch (error) {
        alert("调零命令发送失败，请重试！");
        console.error("调零命令发送失败", error);
      }
    } else {
      alert("串口未连接，无法发送调零命令");
    }
  };

  const handleClosePump = async () => {
    if (serialPort) {
      try {
        const writer = serialPort.writable.getWriter();
        await writer.write(new Uint8Array([0x02]));
        writer.releaseLock();
        console.log("已发送关泵命令 0x02");
      } catch (error) {
        console.error("发送关泵命令失败:", error);
        alert("发送关泵命令失败，请重试");
      }
    } else {
      alert("串口未连接，无法发送关泵命令");
    }
    resetAll();
  };

  const resetAll = () => {
    setStartedDetection(false);
    setCountdown(0);
    setAfterDetectionCountdown(60);
    setSelfCheckCountdown(0);
    setDeviceSelfCheckCountdown(15);
    setHighIdleDataReady(false);
    setLowIdleDataReady(false); //
    setHighIdleAllData([]);
    setLowIdleAllData([]);
    setHighInputs({ CO: "", HC: "", NO: "", CO2: "", O2: "", λ: "" });
    setLowInputs({ CO: "", HC: "", NO: "", CO2: "", O2: "", λ: "" });
  };
  const closePumpSentRef = useRef(false);

  const [showDropdown, setShowDropdown] = useState(false);

  // 新增：WebSocket连接状态和最新AI诊断结果
  const [wsConnected, setWsConnected] = useState(false);
  const [aiDiagnosisWsResult, setAiDiagnosisWsResult] = useState("");

  // 新增：WebSocket实例引用
  const wsRef = React.useRef(null);
  // 屏蔽特定串口选择对话框干扰日志

  // 新增：使用轮询方式替代WebSocket，定时fetch后端AI诊断结果
  React.useEffect(() => {
    let intervalId = null;
    const fetchAiDiagnosis = async () => {
      try {
        // 由于API_BASE是axios实例，不能直接用作字符串，改用环境变量或硬编码后端地址
        const baseUrl =
          process.env.REACT_APP_API_BASE_URL || "http://localhost:4000";
        const url = baseUrl.endsWith("/")
          ? `${baseUrl}api/latest-ai-diagnosis`
          : `${baseUrl}/api/latest-ai-diagnosis`;
        const response = await fetch(url, {
          headers: {
            Accept: "application/json",
          },
        });
        if (response.ok) {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await response.json();
            if (data && data.aiDiagnosis) {
              setAiDiagnosisWsResult(data.aiDiagnosis);
              setWsConnected(true);
            } else {
              setWsConnected(false);
            }
          } else {
            //      console.error("响应不是JSON，content-type:", contentType);
            setWsConnected(false);
          }
        } else {
          setWsConnected(false);
        }
      } catch (error) {
        //    console.error("fetch AI诊断结果失败:", error);
        setWsConnected(false);
      }
    };

    fetchAiDiagnosis();
    intervalId = setInterval(fetchAiDiagnosis, 5000); // 每5秒轮询一次

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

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
  const [result, setResult] = useState("--");
  const [repairLevelDetails, setRepairLevelDetails] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(false);

  // 新增：提交检测数据并生成报告函数
  const handleSubmitDiagnosis = async () => {
    if (!selectedPlate) {
      alert("请选择车牌号后再发送");
      return;
    }
    // setLoading(true);
    setDownloading(true);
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

  // 新增：设备自检中倒计时状态
  const [deviceSelfCheckCountdown, setDeviceSelfCheckCountdown] = useState(15);

  const [modalStatus, setModalStatus] = useState("normal");

  // 计时器引用，避免多次创建
  const timerRef = useRef(null);

  // 新增：下一页 modal 显示控制
  const [showNextPageModal, setShowNextPageModal] = useState(false);

  // 监听modalStatus变化，保存上一个状态
  useEffect(() => {
    setPreviousModalStatus((prev) => {
      if (modalStatus !== prev) {
        return modalStatus;
      }
      return prev;
    });
  }, [modalStatus]);

  // 新增：dieselStandardComplete倒计时逻辑及发送"A6 5A"命令
  useEffect(() => {
    let sendInterval = null;
    let sendTimeout = null;
    let timer = null;

    if (modalStatus === "dieselStandardComplete" && serialPort) {
      // 20毫秒发送一次"A6 5A"
      sendInterval = setInterval(async () => {
        try {
          const writer = await serialPort.writable.getWriter();
          await writer.write(new Uint8Array([0xa6, 0x5a]));
          writer.releaseLock();
          console.log("发送命令 A6 5A");
        } catch (error) {
          console.error("发送命令 A6 5A 失败:", error);
        }
      }, 20);

      // 3秒后停止发送
      sendTimeout = setTimeout(() => {
        if (sendInterval) {
          clearInterval(sendInterval);
          sendInterval = null;
          console.log("停止发送命令 A6 5A");
        }
      }, 3000);

      // 修复：只依赖 modalStatus 和 serialPort，定时器只创建一次
      timer = setInterval(() => {
        setDieselCompleteCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            if (sendInterval) {
              clearInterval(sendInterval);
              sendInterval = null;
              console.log("倒计时结束，停止发送命令 A6 5A");
            }
            if (sendTimeout) {
              clearTimeout(sendTimeout);
              sendTimeout = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timer) clearInterval(timer);
        if (sendInterval) clearInterval(sendInterval);
        if (sendTimeout) clearTimeout(sendTimeout);
      };
    } else if (modalStatus !== "dieselStandardComplete") {
      // 重置倒计时
      setDieselCompleteCountdown(15);
    }
  }, [modalStatus, serialPort]);

  // 新增：dieselMeasurementComplete倒计时状态
  const [dieselMeasurementCountdown, setDieselMeasurementCountdown] =
    useState(3);
  // 新增：检测完成提示
  const [dieselMeasurementDone, setDieselMeasurementDone] = useState(false);
  // 逻辑已迁移到 DieselMeasurementCompletePanel 组件

  useEffect(() => {
    // 只要进入倒计时为0且在等待关泵阶段，自动发一次
    if (
      modalStatus === "afterLowIdleWaitClosePump" &&
      afterDetectionCountdown === 0 &&
      serialPort &&
      !closePumpSentRef.current
    ) {
      closePumpSentRef.current = true; // 标记已发送
      (async () => {
        try {
          const writer = serialPort.writable.getWriter();
          await writer.write(new Uint8Array([0x02]));
          writer.releaseLock();
          console.log("【自动】倒计时结束，已向串口发送关泵命令 0x02");
        } catch (e) {
          console.error("【自动关泵】发送串口命令失败", e);
        }
      })();
    }
    // 只要不是该阶段，自动清除发送标志
    if (modalStatus !== "afterLowIdleWaitClosePump") {
      closePumpSentRef.current = false;
    }
  }, [modalStatus, afterDetectionCountdown, serialPort]);
  useEffect(() => {
    if (
      modalStatus === "afterLowIdleWaitClosePump" &&
      afterDetectionCountdown > 0
    ) {
      const timer = setInterval(() => {
        setAfterDetectionCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer); // ✅ 在这里清除定时器
            return 0; // ✅ 设置倒计时为 0
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer); // ✅ 清理副作用，防止重复
    }
  }, [modalStatus, afterDetectionCountdown]);

  // 新增：设备自检中倒计时递减
  useEffect(() => {
    if (modalStatus === "SelfInspection" && deviceSelfCheckCountdown > 0) {
      const timer = setInterval(() => {
        setDeviceSelfCheckCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            // 倒计时结束后切换modalStatus为SelfInspectionCompleted
            setModalStatus("SelfInspectionCompleted");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [modalStatus, deviceSelfCheckCountdown]);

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

  useEffect(() => {
    if (modalStatus === "calibrating") {
      handleCalibrateDevice();
    }
    // eslint-disable-next-line
  }, [modalStatus]);
  // 单独处理 SelfInspection 模式下每秒发 0x03 并读一次包
  useEffect(() => {
    if (modalStatus !== "SelfInspection" || !serialPort) return;

    const id = setInterval(async () => {
      let reader;
      try {
        // 发包
        const writer = await getWriter();
        await writer.write(new Uint8Array([0x03]));
        releaseWriter();

        // 用统一的 getReader/releaseReader
        reader = getReader();
        const { value, done } = await reader.read();
        if (!done && value && value.length >= 19) {
          const start = value.indexOf(0x06);
          if (start >= 0 && value.length - start >= 19) {
            const packet = value.slice(start, start + 19);
            const parsed = parseInspectionData(packet);
            console.log("SelfInspection parsed =", parsed);
            // 打印收到的原始数据包和解析后结果
            console.log(
              "[自检] 收到原始字节:",
              Array.from(packet),
              "解析结果:",
              parsed
            );

            setSelfInspectData({
              CO: parsed.CO.toFixed(2),
              HC: parsed.HC.toFixed(2),
              NO: parsed.NO.toFixed(2),
              CO2: parsed.CO2.toFixed(2),
              O2: parsed.O2.toFixed(2),
              λ: parsed.lambda.toFixed(2),
            });
          }
        }
      } catch (err) {
        console.error("SelfInspection 读取或解析数据失败", err);
      } finally {
        // 一定释放
        await releaseReader();
      }
    }, 200);

    return () => {
      clearInterval(id);
      // 离开自检要再释放一次
      releaseReader();
    };
  }, [modalStatus, serialPort]);

  // 监听倒计时变化，自动切换状态和发送串口数据
  useEffect(() => {
    let intervalId;

    // 只有在串口已打开、倒计时>0，并且处于高怠速或低怠速阶段时才启动定时发 0x03
    if (
      serialPort &&
      countdown > 0 &&
      (modalStatus === "highIdleThrottle" ||
        modalStatus === "releaseThrottleIdle")
    ) {
      intervalId = setInterval(async () => {
        try {
          // 每次都重新拿 writer
          const writer = await serialPort.writable.getWriter();
          await writer.write(new Uint8Array([0x03]));
          // 写完立即释放
          writer.releaseLock();
        } catch (e) {
          console.error("发送 0x03 失败：", e);
        }
      }, 1000);
    }

    // 原来的倒计时触发采集逻辑保持不变
    if (countdown === 30) {
      if (modalStatus === "highIdleThrottle") {
        fetchInspectionDataAndSave("highIdle");
      } else if (modalStatus === "releaseThrottleIdle") {
        fetchInspectionDataAndSave("lowIdle");
      }
    }

    if (countdown === 0) {
      if (modalStatus === "highIdleThrottle") {
        setModalStatus("prepareLowIdle");
        setCountdown(15);
      } else if (modalStatus === "prepareLowIdle") {
        setModalStatus("releaseThrottleIdle");
        setCountdown(30);
        // 立刻开始读包
        fetchInspectionDataAndSave("lowIdle");
      } else if (modalStatus === "releaseThrottleIdle") {
        // 切到“等待关泵”状态，同时初始化 60 秒倒计时
        setModalStatus("afterLowIdleWaitClosePump");
        setAfterDetectionCountdown(60);
      } else if (modalStatus === "prepareHighIdle") {
        setModalStatus("highIdleThrottle");
        setCountdown(30);
        // 立即开始实时读包
        fetchInspectionDataAndSave("highIdle");
      }
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [serialPort, countdown, modalStatus]);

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
    // 延时200ms，确保串口ready
    await new Promise((resolve) => setTimeout(resolve, 200));
    // 如果是氮氧检测，不发送A1 5F命令
    console.log("执行handleDieselStartDetection");

    if (serialPort) {
      try {
        // 🚀 第一步：只有非氮氧检测才发送 A1 5F（在倒计时结束立即执行）
        if (detectionType !== "nox") {
          const writer = await getWriter();
          await writer.write(new Uint8Array([0xa1, 0x5f]));
          releaseWriter();
          console.log("已发送 A1 5F 到串口设备");
        }

        // 第二步：监听串口是否返回 A1005F 或 A1FF60
        const reader = getReader();
        if (!reader) {
          console.error("无法获取串口读取器");

          setShowModal(true);
          return;
        }
        let gotResponse = false;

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
                setModalStatus("preheating");
                setShowModal(true);
                gotResponse = true;
                break;
              } else if (hex === "A1FF60") {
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
  function getIdleCheckResult(data) {
    // data: {CO, HC, NO, CO2, O2, λ}（全部是字符串，已toFixed）
    const reasons = [];
    const O2 = parseFloat(data.O2);
    const CO = parseFloat(data.CO);
    const HC = parseFloat(data.HC);

    if (isNaN(O2) || isNaN(CO) || isNaN(HC))
      return { qualified: false, reasons: ["数据异常"] };

    if (O2 > 6) reasons.push(`氧气超标 O₂ = ${O2} > 6`);
    if (CO > 0.2) reasons.push(`CO 超标 CO = ${CO} > 0.2`);
    if (HC > 50) reasons.push(`HC 超标 HC = ${HC} > 50`);

    return {
      qualified: reasons.length === 0,
      reasons,
    };
  }

  async function fetchInspectionDataAndSave(whichPhase) {
    // 1. 保证先释放掉任何旧 reader
    await releaseReader();

    // 2. 再安全拿新的 reader
    const reader = getReader();
    if (!reader) {
      console.warn("无法获取串口reader");
      return;
    }

    // 触发一次测量
    const writer = await serialPort.writable.getWriter();
    await writer.write(new Uint8Array([0x03]));
    writer.releaseLock();

    const EXPECTED_LEN = 19;
    const TIMEOUT_MS = 30000;
    const start = Date.now();
    let buffer = [];

    try {
      while (Date.now() - start < TIMEOUT_MS) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value?.length) {
          buffer.push(...value);

          const idx = buffer.indexOf(0x06);
          if (idx >= 0 && buffer.length - idx >= EXPECTED_LEN) {
            const packet = buffer.slice(idx, idx + EXPECTED_LEN);
            console.log(`[${whichPhase}] 收到19字节原始包:`, packet);

            const parsed = parseInspectionData(packet);
            if (parsed) {
              // 更新对应状态
              if (whichPhase === "highIdle") {
                setHighIdleData(parsed);
                setHighIdleDataReady(true); // ← 记得标记就绪
                setHighInputs({
                  // 更新界面
                  CO: parsed.CO.toFixed(2),
                  HC: parsed.HC.toFixed(2),
                  NO: parsed.NO.toFixed(2),
                  CO2: parsed.CO2.toFixed(2),
                  O2: parsed.O2.toFixed(2),
                  λ: parsed.lambda.toFixed(2),
                });
              } else {
                setLowIdleData(parsed);
                setLowIdleDataReady(true); // ← 记得标记就绪
                setLowInputs({
                  CO: parsed.CO.toFixed(2),
                  HC: parsed.HC.toFixed(2),
                  NO: parsed.NO.toFixed(2),
                  CO2: parsed.CO2.toFixed(2),
                  O2: parsed.O2.toFixed(2),
                  λ: parsed.lambda.toFixed(2),
                });
              }
            }

            break; // 拿到第一帧就退出
          }
        }
      }
    } catch (err) {
      console.error("读取串口数据异常:", err);
    } finally {
      await releaseReader();
    }
  }

  // 新增：监听高怠速和低怠速平均值，均准备好后调用 handleSubmitDiagnosis
  React.useEffect(() => {
    console.log("useEffect 监听高怠速和低怠速数据变化", {
      highIdleData,
      lowIdleData,
      highIdleDataReady,
      lowIdleDataReady,
    });
    if (
      highIdleDataReady &&
      lowIdleDataReady &&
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
  }, [highIdleData, lowIdleData, highIdleDataReady, lowIdleDataReady]);

  // 新增：定时轮询后端最新AI诊断结果，刷新显示
  React.useEffect(() => {
    // 轮询代码已删除，改为仅依赖WebSocket推送
  }, []);

  // 新增：倒计时自动递减
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleTabChange = (tab) => setSelectedTab(tab);

  async function generateExhaustReportPdf(data) {
    // —— 0. 初始化 A4 画布 ——
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    // —— 1. 嵌入中文字体 ——
    const fontUrl = "/assets/fonts/NotoSansSC-VariableFont_wght.ttf";
    const fontBuf = await fetch(fontUrl).then((r) => r.arrayBuffer());
    const fontBase64 = btoa(
      new Uint8Array(fontBuf).reduce((s, b) => s + String.fromCharCode(b), "")
    );
    doc.addFileToVFS("NotoSansSC.ttf", fontBase64);
    doc.addFont("NotoSansSC.ttf", "NotoSansSC", "normal");
    doc.setFont("NotoSansSC", "normal");

    // —— 2. 标题 & 编号/日期 ——
    doc.setFontSize(18);
    doc.text("汽车尾气检测诊断报告单", W / 2, 40, { align: "center" });
    doc.setFontSize(10);
    doc.text(`报告编号：${data.reportNumber}`, 40, 60);
    doc.text(`检测日期：${data.reportDate}`, W - 40, 60, { align: "right" });

    // —— 3. 车辆基本信息表格 ——
    autoTable(doc, {
      startY: 80,
      margin: { left: 40, right: 40 },
      theme: "grid",
      head: [["车牌", "车 VIN", "车型", "上牌日期", "行驶里程", "燃料类型"]],
      body: [
        [
          data.vehicle.plate,
          data.vehicle.vin,
          data.vehicle.model,
          data.vehicle.registerDate,
          data.vehicle.mileage,
          data.vehicle.fuelType,
        ],
      ],
      tableWidth: 460,
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 80 },
        2: { cellWidth: 80 },
        3: { cellWidth: 80 },
        4: { cellWidth: 80 },
        5: { cellWidth: 80 },
      },
      styles: {
        font: "NotoSansSC",
        fontSize: 9,
        cellPadding: 4,
        overflow: "linebreak",
      },
      headStyles: {
        font: "NotoSansSC",
        fontStyle: "normal",
        fillColor: [245, 245, 245],
        textColor: [0, 0, 0],
        halign: "center",
        valign: "middle",
        lineWidth: 0.5,
      },
      bodyStyles: {
        font: "NotoSansSC",
        lineWidth: 0.5,
      },
    });

    // 记录表格底部 y
    let cursorY = doc.lastAutoTable.finalY + 20;

    // —— 4. 雷达图（150×150pt）放右侧 ——
    const radarImg = await createRadarChart(
      {
        CO: data.highSpeed.CO,
        HC: data.highSpeed.HC,
        NO: data.highSpeed.NO,
        CO2: data.highSpeed.CO2,
        O2: data.highSpeed.O2,
        lambda: data.highSpeed.lambda,
      },
      "高怠速"
    );
    const IMG_W = 150,
      IMG_H = 150;
    doc.addImage(radarImg, "PNG", W - IMG_W - 40, cursorY, IMG_W, IMG_H);

    // —— 5. 排放检测信息表格，下移避开雷达图 ——
    cursorY += IMG_H + 10;
    autoTable(doc, {
      startY: cursorY,
      margin: { left: 40 },
      theme: "grid",
      head: [["检测项目", "CO", "HC", "NO", "CO₂", "O₂", "λ"]],
      body: [
        [
          "高怠速检测值",
          data.highSpeed.CO,
          data.highSpeed.HC,
          data.highSpeed.NO,
          data.highSpeed.CO2,
          data.highSpeed.O2,
          data.highSpeed.lambda,
        ],
        [
          "低怠速检测值",
          data.lowSpeed.CO,
          data.lowSpeed.HC,
          data.lowSpeed.NO,
          data.lowSpeed.CO2,
          data.lowSpeed.O2,
          data.lowSpeed.lambda,
        ],
        ["标准限值", "≤0.2", "≤50", "≤65", "≤9", "≤1.0", "0.95~1.05"],
      ],
      tableWidth: 460,
      columnStyles: {
        0: { cellWidth: 100 },
        1: { cellWidth: 60 },
        2: { cellWidth: 60 },
        3: { cellWidth: 60 },
        4: { cellWidth: 60 },
        5: { cellWidth: 60 },
        6: { cellWidth: 60 },
      },
      styles: {
        font: "NotoSansSC",
        fontSize: 9,
        cellPadding: 4,
        overflow: "linebreak",
      },
      headStyles: {
        font: "NotoSansSC",
        fontStyle: "normal",
        fillColor: [245, 245, 245],
        textColor: [0, 0, 0],
        halign: "center",
        valign: "middle",
        lineWidth: 0.5,
      },
      bodyStyles: {
        font: "NotoSansSC",
        lineWidth: 0.5,
      },
    });

    // —— 6. 检测判定及建议 ——
    cursorY = doc.lastAutoTable.finalY + 30;
    doc.setFontSize(12);
    doc.text("检测判定及建议：", 40, cursorY);
    doc.setFontSize(10);
    const adviceLines = doc.splitTextToSize(data.resultText, W - 80);
    doc.text(adviceLines, 40, cursorY + 15);

    // —— 7. 页脚 ——
    doc.setFontSize(9);
    doc.text(`检测单位：${data.vehicle.inspectionCompany}`, 40, H - 40);
    doc.text("客户（签字确认）：", W - 200, H - 40);

    // —— 8. 导出 PDF ——
    doc.save(`尾气检测报告_${data.vehicle.plate}.pdf`);
  }
  const isSelfCheckQualified = () => {
    const HC = parseFloat(selfInspectData.HC);
    const NO = parseFloat(selfInspectData.NO);
    const O2 = parseFloat(selfInspectData.O2);

    if (isNaN(HC) || isNaN(NO) || isNaN(O2)) return false;

    return HC < 15 && NO < 15 && O2 >= 19 && O2 <= 22;
  };

  const getSelfCheckIssues = () => {
    const issues = [];
    const HC = parseFloat(selfInspectData.HC);
    const NO = parseFloat(selfInspectData.NO);
    const O2 = parseFloat(selfInspectData.O2);

    if (isNaN(HC) || isNaN(NO) || isNaN(O2)) return [];

    if (HC >= 15) issues.push(`HC 超标，HC = ${HC.toFixed(2)} ≥ 15`);
    if (NO >= 15) issues.push(`NO 超标，NO = ${NO.toFixed(2)} ≥ 15`);
    if (O2 < 19 || O2 > 22)
      issues.push(`O₂ 不在正常范围，O₂ = ${O2.toFixed(2)} ∉ [19 ~ 22]`);

    return issues;
  };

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
        }
        while (!isCancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            const hexStr = Array.from(value)
              .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
              .join("");
            console.log("串口收到数据:", hexStr);

            if (hexStr.includes("A1005F")) {
              setModalStatus("preheating");
              setShowModal(true);
            } else if (hexStr.includes("A1FF60")) {
              setModalStatus("dieselPreCheck");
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
        <label className="w-24 text-white font-medium">车牌号：</label>
        <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
          {fields.plate}
        </div>
      </div>

      {!startedDetection && (
        <>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">VIN：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.vin}
            </div>
          </div>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">发动机号：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.engine}
            </div>
          </div>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">车型：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.model}
            </div>
          </div>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">年份：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.year}
            </div>
          </div>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">行驶里程：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.mileage}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <label className="w-24 text-white font-medium">能源类型：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.energy}
            </div>
          </div>
          <div className="flex items-center">
            <label className="w-24 text-white font-medium">驱动类型：</label>
            <div className="w-64 px-4 py-2 rounded-lg bg-transparent text-white select-none">
              {fields.drive}
            </div>
          </div>
        </>
      )}
    </div>
  );

  useEffect(() => {
    console.log(
      "当前 startedDetection:",
      startedDetection,
      "selectedTab:",
      selectedTab
    );
  }, [startedDetection, selectedTab]);

  return (
    <div className="flex flex-col h-screen bg-[#080532] text-white">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full"></div>
      {/* 内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="   rounded-2xl p-10  max-h-[80vh] overflow-y-auto text-white">
          <h2 className="text-center text-2xl font-bold mb-8">AI检测诊断</h2>
          {/* 选择车牌，改为输入框+下拉提示 */}
          <div
            className="mb-6 flex flex-col items-center justify-center relative w-72 mx-auto"
            style={{ display: startedDetection ? "none" : "flex" }}
          >
            <label
              className="text-white text-base font-medium mb-1 self-center text-center w-full"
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
              className="w-full px-4 py-2 border border-[#4c4cff] rounded-md bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoComplete="off"
              placeholder="输入车牌号关键字"
            />
            {showDropdown && filteredPlateOptions.length > 0 && (
              <ul className="absolute z-10 top-full left-0 right-0 max-h-48 overflow-y-auto border border-[#4c4cff] bg-[#101040] rounded-b-md shadow-lg">
                {filteredPlateOptions.map(({ plate, plateColor }, index) => (
                  <li
                    key={`${plate}-${plateColor}-${index}`}
                    className="px-4 py-2 cursor-pointer hover:bg-blue-600"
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
          <div
            className="flex justify-center mb-6"
            style={{ display: startedDetection ? "none" : "flex" }}
          >
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ${
                selectedTab === "before"
                  ? "bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white"
                  : "bg-[#101040] text-white"
              }`}
              onClick={() => handleTabChange("before")}
            >
              治理前检测
            </button>
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ml-2 ${
                selectedTab === "after"
                  ? "bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white"
                  : "bg-[#101040] text-white"
              }`}
              onClick={() => handleTabChange("after")}
            >
              治理后检测
            </button>
          </div>
          {/* tab 内容 */}

          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <div
              className="rounded-xl bg-[#101040] border border-[#4c4cff] rounded-b-lg p-6"
              style={{ display: startedDetection ? "none" : "flex" }}
            >
              {selectedTab === "before"
                ? renderFields(fieldsBefore, "before")
                : renderFields(fieldsAfter, "after")}
            </div>
            {startedDetection && (
              <div className="bg-[#101040] min-h-[300px] rounded-xl border border-[#4c4cff] p-6 mx-auto  text-white z-[10] flex flex-col items-center justify-center space-y-6 w-[80vw]">
                <div className="flex flex-col">
                  <div className="flex items-center ">
                    <label className=" text-white font-medium">车牌号：</label>
                    <div className=" px-4 py-2 rounded-lg bg-transparent text-white select-none">
                      {/* 推荐直接用 fieldsBefore/fieldsAfter，确保始终有值 */}
                      {selectedTab === "before"
                        ? fieldsBefore.plate
                        : fieldsAfter.plate}
                    </div>
                    <div className="ml-4 text-white font-medium">
                      能源类型:{" "}
                      {selectedTab === "before"
                        ? fieldsBefore.energy
                        : fieldsAfter.energy}
                    </div>
                    <div className="ml-4 text-white font-medium">
                      <label className="text-white font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="treatmentStatus"
                          value="治理前"
                          checked={selectedTab === "before"}
                          onChange={() => {}}
                          className="mr-1"
                        />
                        治理前
                      </label>
                      <label className="text-white font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="treatmentStatus"
                          value="治理后"
                          checked={selectedTab === "after"}
                          onChange={() => {}}
                          className="mr-1"
                        />
                        治理后
                      </label>
                    </div>
                  </div>

                  <div className="flex space-x-2 mt-2 justify-center">
                    {(selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "柴油车" ? (
                      <>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            ["dieselPreCheck"].includes(modalStatus)
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          开始
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            ["dieselStandardComplete"].includes(modalStatus)
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          校准
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            ["preheating", "preheatDone"].includes(modalStatus)
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          {detectionType === "nox" ? "氮氧检测" : "烟度测量"}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none ${
                            modalStatus === "dieselMeasurementComplete" ||
                            modalStatus === "afterLowIdleWaitClosePump"
                              ? "bg-blue-800 ring-2 ring-blue-400"
                              : "bg-blue-600"
                          }`}
                        >
                          AI诊断
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            modalStatus === "pumpOpening" || modalStatus === "pumpOpenConfirm"
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          开泵
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            modalStatus === "SelfInspection" ||
            modalStatus === "SelfInspectionCompleted"
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          自检
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            modalStatus === "prepareHighIdle" ||
            modalStatus === "highIdleThrottle"
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          高怠速检测
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            modalStatus === "prepareLowIdle" ||
            modalStatus === "releaseThrottleIdle"
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          低怠速检测
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-white text-sm cursor-default select-none
          ${
            modalStatus === "afterLowIdleWaitClosePump"
              ? "bg-blue-800 ring-2 ring-blue-400"
              : "bg-blue-600"
          }
        `}
                        >
                          完成
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {modalStatus === "preheating" && (
                  <>
                    <h3 className="text-xl font-bold text-center mb-[100px]">
                      正在预热...
                    </h3>
                    <div>仪器正在预热中，请稍后尝试</div>

                    <div className="flex justify-center">
                      <button
                        onClick={() => {
                          resetAll();
                          navigate("/inspection-list");
                        }}
                        className="px-6 py-2 mr-[50px] bg-gray-500 text-white rounded hover:bg-gray-600 transition duration-300"
                      >
                        返回
                      </button>

                      <button
                        onClick={handleDieselStartDetection}
                        className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
                      >
                        再次校准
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
                        onClick={async () => {
                          try {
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
                {modalStatus === "SelfInspection" && (
                  <>
                    <h3 className="text-xl font-bold mb-4 text-center">
                      设备自检中
                    </h3>
                    <div className="text-center text-6xl font-bold text-blue-600 mb-4">
                      {deviceSelfCheckCountdown}
                    </div>
                    <div className="text-center">请等待自检完成...</div>
                    <div className="grid grid-cols-2 gap-4 text-left text-sm mt-4">
                      <div>CO：{selfInspectData.CO}</div>
                      <div>HC：{selfInspectData.HC}</div>
                      <div>NO：{selfInspectData.NO}</div>
                      <div>CO₂：{selfInspectData.CO2}</div>
                      <div>O₂：{selfInspectData.O2}</div>
                      <div>λ：{selfInspectData.λ}</div>
                    </div>
                    <button
                      onClick={async () => {
                        if (serialPort) {
                          try {
                            const writer = serialPort.writable.getWriter();
                            await writer.write(new Uint8Array([0x02]));
                            writer.releaseLock();
                            console.log("已发送关泵命令 0x02");
                          } catch (error) {
                            console.error("发送关泵命令失败:", error);
                            alert("发送关泵命令失败，请重试");
                          }
                        } else {
                          alert("串口未连接，无法发送关泵命令");
                        }
                        resetAll();
                      }}
                      className="w-full mt-4 bg-gradient-to-br from-cyan-500 to-cyan-700 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                    >
                      关泵
                    </button>
                  </>
                )}
                {modalStatus === "SelfInspectionCompleted" && (
                  <>
                    <h3 className="text-xl font-bold mb-4 text-center">
                      自检完成（{isSelfCheckQualified() ? "合格" : "不合格"}）
                    </h3>

                    {/* 参数值显示 */}
                    <div className="grid grid-cols-2 gap-4 text-left text-sm mt-4">
                      <div>CO：{selfInspectData.CO}</div>
                      <div
                        className={
                          parseFloat(selfInspectData.HC) >= 15
                            ? "text-red-500"
                            : ""
                        }
                      >
                        HC：{selfInspectData.HC}
                      </div>
                      <div
                        className={
                          parseFloat(selfInspectData.NO) >= 15
                            ? "text-red-500"
                            : ""
                        }
                      >
                        NO：{selfInspectData.NO}
                      </div>
                      <div>CO₂：{selfInspectData.CO2}</div>
                      <div
                        className={
                          parseFloat(selfInspectData.O2) < 19 ||
                          parseFloat(selfInspectData.O2) > 22
                            ? "text-red-500"
                            : ""
                        }
                      >
                        O₂：{selfInspectData.O2}
                      </div>
                      <div>λ：{selfInspectData.λ}</div>
                    </div>

                    {/* 不合格原因显示 */}
                    {!isSelfCheckQualified() && (
                      <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-md text-sm">
                        <p className="font-semibold mb-2">不合格原因：</p>
                        <ul className="list-disc list-inside space-y-1">
                          {getSelfCheckIssues().map((reason, idx) => (
                            <li key={idx}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 操作按钮 */}
                    <div className="flex justify-center mt-6">
                      {/* 不合格才显示调零 */}
                      {!isSelfCheckQualified() && (
                        <button
                          onClick={handleDeviceZeroing}
                          className="mr-4 px-6 py-2 bg-gradient-to-br from-orange-400 to-yellow-500 text-white rounded hover:brightness-110 transition"
                        >
                          调零
                        </button>
                      )}
                      {isSelfCheckQualified() && (
                        <button
                          onClick={() =>
                            setModalStatus("insertSamplingGunConfirm")
                          }
                          className="mr-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          下一步
                        </button>
                      )}
                      <button
                        onClick={resetAll}
                        className="px-6 py-2 bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded hover:brightness-110 transition"
                      >
                        返回
                      </button>
                    </div>
                  </>
                )}
                {/* === 新增：设备数值查看与OBD选择 页面内显示 === */}
                {deviceValueStep === "viewing" && (
                  <div className="flex flex-col items-center">
                    <h3 className="text-xl font-bold mb-4">查看设备数值</h3>
                    <div className="text-6xl font-bold text-blue-600">
                      {deviceValueCountdown > 0 ? deviceValueCountdown : null}
                    </div>
                    <div className="mt-4">正在读取设备数值...</div>
                  </div>
                )}
                {deviceValueStep === "blowPrepare" && (
                  <div className="flex flex-col items-center">
                    <h3 className="text-xl font-bold mb-4">吹拂准备</h3>
                    <div className="text-6xl font-bold text-blue-600 mb-2">
                      {blowCountdown}
                    </div>
                    <div className="mt-4">请准备好进行吹拂...</div>
                  </div>
                )}
                {deviceValueStep === "waitOBD" && (
                  <div className="flex flex-col items-center">
                    <h3 className="text-xl font-bold mb-4">
                      是否读取OBD数据？
                    </h3>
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
                    <h3 className="text-xl font-bold mb-4 text-center">
                      校准设备
                    </h3>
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
                        onClick={async () => {
                          if (!selectedPlate)
                            return alert("请选择车牌号后再开始检测");
                          setStartedDetection(true);

                          try {
                            if (serialPort) {
                              try {
                                await releaseReader();
                                await releaseWriter();
                                await serialPort.close();
                              } catch (e) {
                                console.warn("关闭串口失败:", e);
                              }
                              setSerialPort(null);
                            }

                            const port = await navigator.serial.requestPort();
                            await port.open({ baudRate: 9600 });
                            setSerialPort(port);

                            setModalStatus("dieselPreCheck");
                            setShowModal(true);
                            setDetectionType("smoke");

                            // 迁移sendPreheatCommand逻辑到这里
                            if (port && port.writable) {
                              if (port.writable.locked) {
                                console.warn(
                                  "WritableStream 已锁定，跳过本次写入，防止并发冲突"
                                );
                              } else {
                                let reader;
                                try {
                                  const writer = port.writable.getWriter();
                                  console.log("准备写入命令 A1 5F");
                                  try {
                                    await writer.write(
                                      new Uint8Array([0xa1, 0x5f])
                                    );
                                    console.log("写入命令 A1 5F 完成");
                                  } finally {
                                    try {
                                      writer.releaseLock();
                                      console.log("WritableStream 锁已释放");
                                    } catch (e) {
                                      console.warn(
                                        "释放 WritableStream 锁时出错，可能已释放",
                                        e
                                      );
                                    }
                                  }
                                  console.log(
                                    "Sent preheat command A1 5E to serial port"
                                  );

                                  // 监听返回 A1 FF 60
                                  reader = port.readable.getReader();
                                  let gotResponse = false;
                                  const timeoutId = setTimeout(() => {
                                    if (!gotResponse) {
                                      console.warn(
                                        "监听超时：未收到 A1 FF 60 返回"
                                      );
                                      setModalStatus("preheatFailed");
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

                                  while (!gotResponse) {
                                    const { value, done } = await reader.read();
                                    if (done) break;
                                    if (value && value.length > 2) {
                                      console.log(
                                        "收到数据:",
                                        Array.from(value)
                                          .map((b) =>
                                            b.toString(16).padStart(2, "0")
                                          )
                                          .join(" ")
                                      );
                                      for (
                                        let i = 0;
                                        i < value.length - 2;
                                        i++
                                      ) {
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
                                          console.log(
                                            "收到 A1 FF 60 返回，发送 A0 01 5F"
                                          );
                                          try {
                                            if (port.writable.locked) {
                                              console.warn(
                                                "WritableStream 已锁定，等待解锁"
                                              );
                                              await new Promise((resolve) =>
                                                setTimeout(resolve, 100)
                                              );
                                            }
                                            const writer2 =
                                              port.writable.getWriter();
                                            console.log(
                                              "准备写入命令 A0 01 5F"
                                            );
                                            try {
                                              await writer2.write(
                                                new Uint8Array([
                                                  0xa0, 0x01, 0x5f,
                                                ])
                                              );
                                              console.log(
                                                "写入命令 A0 01 5F 完成"
                                              );
                                            } finally {
                                              writer2.releaseLock();
                                            }
                                            console.log(
                                              "Sent command A0 01 5F to serial port"
                                            );

                                            // 继续监听 A0 60，超时2秒
                                            let gotSecondResponse = false;
                                            const secondTimeoutId = setTimeout(
                                              () => {
                                                if (!gotSecondResponse) {
                                                  console.warn(
                                                    "监听超时：未收到 A0 60 返回，实时检测失败"
                                                  );
                                                  setModalStatus(
                                                    "preheatFailed"
                                                  );
                                                  try {
                                                    reader.releaseLock();
                                                  } catch (e) {
                                                    console.warn(
                                                      "reader.releaseLock() 出错，可能已释放",
                                                      e
                                                    );
                                                  }
                                                }
                                              },
                                              2000
                                            );

                                            while (!gotSecondResponse) {
                                              const {
                                                value: val2,
                                                done: done2,
                                              } = await reader.read();
                                              if (done2) break;
                                              if (val2 && val2.length > 1) {
                                                console.log(
                                                  "收到数据:",
                                                  Array.from(val2)
                                                    .map((b) =>
                                                      b
                                                        .toString(16)
                                                        .padStart(2, "0")
                                                    )
                                                    .join(" ")
                                                );
                                                let foundA0 = false;
                                                let foundA2 = false;
                                                for (
                                                  let j = 0;
                                                  j < val2.length - 1;
                                                  j++
                                                ) {
                                                  if (
                                                    val2[j] === 0xa0 &&
                                                    val2[j + 1] === 0x60
                                                  ) {
                                                    // 收到A0 60，立即发送A2 5E
                                                    foundA0 = true;
                                                    gotSecondResponse = true;
                                                    clearTimeout(
                                                      secondTimeoutId
                                                    );
                                                    console.log(
                                                      "收到 A0 60 返回，立即发送 A2 5E"
                                                    );
                                                    // 发送A2 5E
                                                    try {
                                                      if (
                                                        port.writable.locked
                                                      ) {
                                                        console.warn(
                                                          "WritableStream 已锁定，等待解锁"
                                                        );
                                                        await new Promise(
                                                          (resolve) =>
                                                            setTimeout(
                                                              resolve,
                                                              100
                                                            )
                                                        );
                                                      }
                                                      const writerA2 =
                                                        port.writable.getWriter();
                                                      try {
                                                        await writerA2.write(
                                                          new Uint8Array([
                                                            0xa2, 0x5e,
                                                          ])
                                                        );
                                                        console.log(
                                                          "写入命令 A2 5E 完成"
                                                        );
                                                      } finally {
                                                        writerA2.releaseLock();
                                                      }
                                                      // 监听A2 5E反馈，2秒超时
                                                      let gotA2Response = false;
                                                      const a2TimeoutId =
                                                        setTimeout(() => {
                                                          if (!gotA2Response) {
                                                            console.warn(
                                                              "监听超时：未收到 A2 5E 返回，实时检测失败"
                                                            );
                                                            setModalStatus(
                                                              "preheatFailed"
                                                            );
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
                                                        const {
                                                          value: val3,
                                                          done: done3,
                                                        } = await reader.read();
                                                        if (done3) break;
                                                        if (
                                                          val3 &&
                                                          val3.length > 1
                                                        ) {
                                                          console.log(
                                                            "收到数据:",
                                                            Array.from(val3)
                                                              .map((b) =>
                                                                b
                                                                  .toString(16)
                                                                  .padStart(
                                                                    2,
                                                                    "0"
                                                                  )
                                                              )
                                                              .join(" ")
                                                          );
                                                          for (
                                                            let k = 0;
                                                            k < val3.length - 1;
                                                            k++
                                                          ) {
                                                            if (
                                                              val3[k] ===
                                                                0xa2 &&
                                                              val3[k + 1] ===
                                                                0x5e
                                                            ) {
                                                              gotA2Response = true;
                                                              clearTimeout(
                                                                a2TimeoutId
                                                              );
                                                              setModalStatus(
                                                                "preheatSuccess"
                                                              );
                                                              console.log(
                                                                "收到 A2 5E 返回，立即发送 A8 58"
                                                              );
                                                              // 发送A8 58
                                                              console.log(
                                                                "准备发送命令 A8 58"
                                                              );
                                                              try {
                                                                if (
                                                                  port.writable
                                                                    .locked
                                                                ) {
                                                                  console.warn(
                                                                    "WritableStream 已锁定，等待解锁"
                                                                  );
                                                                  await new Promise(
                                                                    (resolve) =>
                                                                      setTimeout(
                                                                        resolve,
                                                                        100
                                                                      )
                                                                  );
                                                                }
                                                                const writerA8 =
                                                                  port.writable.getWriter();
                                                                try {
                                                                  await writerA8.write(
                                                                    new Uint8Array(
                                                                      [
                                                                        0xa8,
                                                                        0x58,
                                                                      ]
                                                                    )
                                                                  );
                                                                  console.log(
                                                                    "写入命令 A8 58 完成，开始监听返回 A8 58"
                                                                  );
                                                                } finally {
                                                                  writerA8.releaseLock();
                                                                }
                                                                // 监听A8 58
                                                                // 这里可以调用等待函数，或省略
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
                                                  if (
                                                    val2[j] === 0xa2 &&
                                                    val2[j + 1] === 0x5e
                                                  ) {
                                                    // 收到A2 5E，立即发送A8 58
                                                    foundA2 = true;
                                                    gotSecondResponse = true;
                                                    clearTimeout(
                                                      secondTimeoutId
                                                    );
                                                    setModalStatus(
                                                      "preheatSuccess"
                                                    );
                                                    console.log(
                                                      "收到 A2 5E 返回，立即发送 A8 58"
                                                    );
                                                    try {
                                                      if (
                                                        port.writable.locked
                                                      ) {
                                                        console.warn(
                                                          "WritableStream 已锁定，等待解锁"
                                                        );
                                                        await new Promise(
                                                          (resolve) =>
                                                            setTimeout(
                                                              resolve,
                                                              100
                                                            )
                                                        );
                                                      }
                                                      const writerA8 =
                                                        port.writable.getWriter();
                                                      try {
                                                        await writerA8.write(
                                                          new Uint8Array([
                                                            0xa8, 0x58,
                                                          ])
                                                        );
                                                        console.log(
                                                          "写入命令 A8 58 完成，开始监听返回 A8 58"
                                                        );
                                                      } finally {
                                                        writerA8.releaseLock();
                                                      }
                                                      // 监听A8 58
                                                      // 这里可以调用等待函数，或省略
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
                                                  setModalStatus(
                                                    "preheatFailed"
                                                  );
                                                  console.warn(
                                                    "反馈值不是A0 60/A2 5E，实时检测失败"
                                                  );
                                                }
                                              }
                                            }
                                          } catch (error) {
                                            console.error(
                                              "Failed to send command A0 01 5F:",
                                              error
                                            );
                                          }
                                          break;
                                        } else if (isA1015E) {
                                          console.log("收到 A1 01 5E 返回");
                                          gotResponse = true;
                                          clearTimeout(timeoutId);
                                          console.log(
                                            "收到 A1 01 5E 返回，发送 A2 5E"
                                          );
                                          try {
                                            if (port.writable.locked) {
                                              console.warn(
                                                "WritableStream 已锁定，等待解锁"
                                              );
                                              await new Promise((resolve) =>
                                                setTimeout(resolve, 100)
                                              );
                                            }
                                            const writer2 =
                                              port.writable.getWriter();
                                            console.log("准备写入命令 A2 5E");
                                            try {
                                              await writer2.write(
                                                new Uint8Array([0xa2, 0x5e])
                                              );
                                              console.log(
                                                "写入命令 A2 5E 完成"
                                              );
                                            } finally {
                                              writer2.releaseLock();
                                            }
                                            console.log(
                                              "Sent command A2 5E to serial port"
                                            );

                                            // 监听A2 5E反馈，2秒超时
                                            let gotA2Response = false;
                                            const a2TimeoutId = setTimeout(
                                              () => {
                                                if (!gotA2Response) {
                                                  console.warn(
                                                    "监听超时：未收到 A2 5E 返回，实时检测失败"
                                                  );
                                                  setModalStatus(
                                                    "preheatFailed"
                                                  );
                                                  try {
                                                    reader.releaseLock();
                                                  } catch (e) {
                                                    console.warn(
                                                      "reader.releaseLock() 出错，可能已释放",
                                                      e
                                                    );
                                                  }
                                                }
                                              },
                                              2000
                                            );

                                            while (!gotA2Response) {
                                              const {
                                                value: val3,
                                                done: done3,
                                              } = await reader.read();
                                              if (done3) break;
                                              if (val3 && val3.length > 1) {
                                                console.log(
                                                  "收到数据:",
                                                  Array.from(val3)
                                                    .map((b) =>
                                                      b
                                                        .toString(16)
                                                        .padStart(2, "0")
                                                    )
                                                    .join(" ")
                                                );
                                                for (
                                                  let j = 0;
                                                  j < val3.length - 1;
                                                  j++
                                                ) {
                                                  if (
                                                    val3[j] === 0xa2 &&
                                                    val3[j + 1] === 0x5e
                                                  ) {
                                                    gotA2Response = true;
                                                    clearTimeout(a2TimeoutId);
                                                    setModalStatus(
                                                      "preheatSuccess"
                                                    );
                                                    console.log(
                                                      "收到 A2 5E 返回，立即发送 A8 58"
                                                    );
                                                    // 发送A8 58
                                                    console.log(
                                                      "准备发送命令 A8 58"
                                                    );
                                                    try {
                                                      if (
                                                        port.writable.locked
                                                      ) {
                                                        console.warn(
                                                          "WritableStream 已锁定，等待解锁"
                                                        );
                                                        await new Promise(
                                                          (resolve) =>
                                                            setTimeout(
                                                              resolve,
                                                              100
                                                            )
                                                        );
                                                      }
                                                      const writerA8 =
                                                        port.writable.getWriter();
                                                      try {
                                                        await writerA8.write(
                                                          new Uint8Array([
                                                            0xa8, 0x58,
                                                          ])
                                                        );
                                                        console.log(
                                                          "写入命令 A8 58 完成，开始监听返回 A8 58"
                                                        );
                                                      } finally {
                                                        writerA8.releaseLock();
                                                      }
                                                      // 监听A8 58
                                                      // 这里可以调用等待函数，或省略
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
                                        } else if (isA1005F) {
                                          console.log("收到 A1 00 5F 返回");
                                          gotResponse = true;
                                          clearTimeout(timeoutId);
                                          console.log(
                                            "收到 A1 00 5F 返回，无需发送命令"
                                          );
                                          break;
                                        }
                                      }
                                    }
                                  }
                                  try {
                                    reader.releaseLock();
                                  } catch (e) {
                                    console.warn(
                                      "释放 reader 锁时出错，可能已释放",
                                      e
                                    );
                                  }
                                } catch (error) {
                                  console.error(
                                    "Failed to send preheat command:",
                                    error
                                  );
                                  if (reader) {
                                    try {
                                      reader.releaseLock();
                                    } catch (e) {
                                      console.warn(
                                        "释放 reader 锁时出错，可能已释放",
                                        e
                                      );
                                    }
                                  }
                                }
                              }
                            }

                            await handleDieselStartDetection();
                          } catch (error) {
                            console.error("串口打开失败:", error);
                            alert(error);
                            resetAll();
                          }
                        }}
                        className="flex flex-col items-center justify-center bg-gradient-to-br from-[#34D399] to-[#059669] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                      >
                        烟度检测
                      </button>
                    </div>
                  </>
                )}
                {modalStatus === "pumpOpening" && (
                  <div className="h-[100px] flex flex-col items-center justify-center">
                    <h3 className="text-xl font-bold mb-4 text-center">开泵</h3>
                    <button
                      onClick={() => {
                        setModalStatus("pumpOpenConfirm");
                      }}
                      className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      开泵
                    </button>
                  </div>
                )}
                {modalStatus === "pumpOpenConfirm" && (
                  <div>
                    <div className="rounded-lg p-6 w-96 max-w-full text-center">
                      <h3 className="text-lg font-bold mb-4 text-white">
                        开泵提示
                      </h3>
                      <p className="mb-6 text-gray-300">
                        请确认排气管及气源处理器内无积水，否则可能导致设备损坏
                      </p>
                      <div className="flex justify-center space-x-4">
                        <button
                          onClick={async () => {
                            if (serialPort) {
                              try {
                                const writer = serialPort.writable.getWriter();
                                await writer.write(new Uint8Array([0x01]));
                                writer.releaseLock();
                                console.log("已发送开泵命令 0x01");
                              } catch (error) {
                                console.error("发送开泵命令失败:", error);
                              }
                            } else {
                              console.warn("串口未打开，无法发送开泵命令");
                            }

                            // 先重置自检倒计时和数据
                            setDeviceSelfCheckCountdown(15);
                            setSelfInspectData({
                              CO: "--",
                              HC: "--",
                              NO: "--",
                              CO2: "--",
                              O2: "--",
                              λ: "--",
                            });
                            // 再进入自检
                            setModalStatus("SelfInspection");
                          }}
                          className="px-6 py-2 bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white rounded hover:brightness-110 transition duration-300"
                        >
                          确认
                        </button>

                        <button
                          onClick={() => {
                            setModalStatus("normal");
                          }}
                          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] rounded "
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {modalStatus === "preheatFailed" && (
                  <>
                    <h3 className="text-xl font-bold mb-4 text-center text-red-600">
                      没有进入预热状态
                    </h3>
                    <div className="flex justify-center">
                      <button
                        onClick={() => {
                          setModalStatus("normal");
                        }}
                        className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400"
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
                          setModalStatus("normal");
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        继续
                      </button>
                    </div>
                  </>
                )}
                {modalStatus === "preheat01Success" && (
                  <div className="h-[100px]">
                    <h3 className="text-xl font-bold mb-4 text-center text-green-600">
                      打开泵成功
                    </h3>
                  </div>
                )}
                {modalStatus === "preheat01Failed" && (
                  <div className="h-[100px]">
                    <h3 className="text-xl font-bold mb-4 text-center text-green-600">
                      打开泵成功
                    </h3>
                  </div>
                )}
                {/* 将三元催化加热到正常工作温度（300度以上） */}
                {modalStatus === "preheat" && (
                  <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h3 className="text-xl font-bold text-white">
                      将三元催化加热到正常工作温度（300度以上）
                    </h3>
                    {/* 倒计时数字 */}
                    <div className="text-6xl font-bold text-blue-600">
                      {countdown > 0 ? countdown : null}
                    </div>
                  </div>
                )}
                {modalStatus === "prepSafety" && (
                  <>
                    <h3 className="text-xl font-bold mb-4 text-center">
                      检测准备与安全事项
                    </h3>
                    <div className="mb-4 whitespace-pre-line text-sm leading-relaxed">
                      1、发动机预热 (冷却液温度80°以上)
                      {"\n"}2、三元催化预热到工作温度
                      {"\n"}3、关闭空调，灯光等负载设备
                      {"\n"}4、检查设备滤芯管路连接是否正常
                      {"\n"}5、排气管与水杯内有无积水
                    </div>
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => {
                          setModalStatus("pumpOpening");
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        下一步
                      </button>
                      <button
                        onClick={() => {
                          setModalStatus("normal");
                        }}
                        className="px-4 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
                      >
                        取消
                      </button>
                    </div>
                  </>
                )}
                {modalStatus === "confirmNextStep" && (
                  <div className="h-[100px]">
                    <h3 className="text-xl font-bold mb-10 text-center">
                      插入取样枪
                    </h3>
                    {selfCheckCountdown > 0 && (
                      <div className="text-center text-6xl font-bold text-blue-600 mb-4">
                        {selfCheckCountdown}
                      </div>
                    )}

                    <div className="flex justify-center space-x-4">
                      <button
                        disabled={selfCheckCountdown > 0}
                        onClick={() => {
                          setModalStatus("prepareHighIdle");
                          setCountdown(10);
                        }}
                        className={`px-4 py-2 rounded text-white hover:bg-blue-700 ${
                          selfCheckCountdown > 0
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600"
                        }`}
                      >
                        {selfCheckCountdown > 0
                          ? `请等待 ${selfCheckCountdown} 秒`
                          : "确认插入取样枪"}
                      </button>
                    </div>
                  </div>
                )}
                {modalStatus === "qualified" && (
                  <>
                    <h3 className="text-xl font-bold mb-4 text-center">
                      检测合格
                    </h3>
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
                              //   if (energy === "柴油车") {
                              //     const writer = serialPort.writable.getWriter();
                              //     await writer.write(new Uint8Array([0xa8, 0x58]));
                              //     writer.releaseLock();
                              //     console.log("发送 A858 到串口设备");
                              //   }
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
                        确认插入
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
                          setModalStatus("normal");
                        }}
                        className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400"
                      >
                        确认
                      </button>
                    </div>
                  </>
                )}
                {modalStatus === "afterLowIdleWaitClosePump" ? (
                  afterDetectionCountdown > 0 ? (
                    <div className="w-full flex flex-col items-center justify-center text-white p-8">
                      {/* —— 两列结果展示 —— */}
                      <div className="w-full grid grid-cols-2 gap-4 mb-6 bg-[#18184a] rounded-lg p-4">
                        {/* 高怠速 */}
                        <div>
                          <h4 className="text-lg font-semibold mb-2">
                            高怠速检测值
                          </h4>
                          <ul className="text-sm space-y-1">
                            <li>CO：{highInputs.CO || "--"}</li>
                            <li>HC：{highInputs.HC || "--"}</li>
                            <li>NO：{highInputs.NO || "--"}</li>
                            <li>CO₂：{highInputs.CO2 || "--"}</li>
                            <li>O₂：{highInputs.O2 || "--"}</li>
                            <li>λ：{highInputs.λ || "--"}</li>
                          </ul>
                        </div>
                        {/* 低怠速 */}
                        <div>
                          <h4 className="text-lg font-semibold mb-2">
                            低怠速检测值
                          </h4>
                          <ul className="text-sm space-y-1">
                            <li>CO：{lowInputs.CO || "--"}</li>
                            <li>HC：{lowInputs.HC || "--"}</li>
                            <li>NO：{lowInputs.NO || "--"}</li>
                            <li>CO₂：{lowInputs.CO2 || "--"}</li>
                            <li>O₂：{lowInputs.O2 || "--"}</li>
                            <li>λ：{lowInputs.λ || "--"}</li>
                          </ul>
                        </div>
                      </div>

                      <h3 className="text-xl font-bold mb-4">
                        请保持页面处于打开状态
                      </h3>
                      <p className="mb-6">60秒后自动关泵中，请勿操作页面</p>
                      <div className="text-6xl font-bold text-blue-400 mb-2">
                        {afterDetectionCountdown}
                      </div>

                      <button
                        onClick={resetAll}
                        className="w-full my-4 bg-gradient-to-br from-blue-400 to-blue-600 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                      >
                        重新测试
                      </button>
                      <button
                        onClick={handleSubmitDiagnosis}
                        className="w-full bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                      >
                        生成诊断报告
                      </button>
                      <button
                        className="w-full my-4 bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                        onClick={() => {
                          const reportData = {
                            reportNumber: "1013907", // 或者从后端获取
                            reportDate: new Date()
                              .toISOString()
                              .slice(0, 19)
                              .replace("T", " "),
                            vehicle: {
                              plate: selectedPlate,
                              vin: fieldsBefore.vin,
                              model: fieldsBefore.model,
                              registerDate: fieldsBefore.year,
                              mileage: fieldsBefore.mileage,
                              fuelType: fieldsBefore.energy,
                              inspectionCompany:
                                repairLevelDetails?.enterpriseName || "",
                            },
                            highSpeed: {
                              CO: Number(highInputs.CO),
                              HC: Number(highInputs.HC),
                              NO: Number(highInputs.NO),
                              CO2: Number(highInputs.CO2),
                              O2: Number(highInputs.O2),
                              lambda: Number(highInputs.λ),
                            },
                            lowSpeed: {
                              CO: Number(lowInputs.CO),
                              HC: Number(lowInputs.HC),
                              NO: Number(lowInputs.NO),
                              CO2: Number(lowInputs.CO2),
                              O2: Number(lowInputs.O2),
                              lambda: Number(lowInputs.λ),
                            },
                            resultText: result,
                          };
                          generateExhaustReportPdf(reportData);
                        }}
                      >
                        下载 PDF 诊断结果
                      </button>
                      <div className="w-full mt-6 text-sm text-gray-400 text-center">
                        AI 诊断结果：{result}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full flex flex-col items-center justify-center text-white p-8">
                      {/* —— 两列结果展示 —— */}
                      <div className="w-full grid grid-cols-2 gap-4 mb-6 bg-[#18184a] rounded-lg p-4">
                        {/* 高怠速 */}
                        <div>
                          <h4 className="text-lg font-semibold mb-2">
                            高怠速检测值
                          </h4>
                          <ul className="text-sm space-y-1">
                            <li
                              className={
                                parseFloat(highInputs.CO) > 0.2
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              CO：{highInputs.CO || "--"}
                            </li>
                            <li
                              className={
                                parseFloat(highInputs.HC) > 50
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              HC：{highInputs.HC || "--"}
                            </li>
                            <li>NO：{highInputs.NO || "--"}</li>
                            <li>CO₂：{highInputs.CO2 || "--"}</li>
                            <li
                              className={
                                parseFloat(highInputs.O2) > 6
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              O₂：{highInputs.O2 || "--"}
                            </li>
                            <li>λ：{highInputs.λ || "--"}</li>
                          </ul>
                          {/* 合格判定和原因 */}
                          {(() => {
                            const { qualified, reasons } =
                              getIdleCheckResult(highInputs);
                            return !qualified ? (
                              <div className="mt-2 text-xs text-red-400">
                                不合格原因：
                                <ul className="list-disc ml-5">
                                  {reasons.map((r, i) => (
                                    <li key={i}>{r}</li>
                                  ))}
                                </ul>
                              </div>
                            ) : null;
                          })()}
                        </div>
                        {/* 低怠速 */}
                        <div>
                          <h4 className="text-lg font-semibold mb-2">
                            低怠速检测值
                          </h4>
                          <ul className="text-sm space-y-1">
                            <li
                              className={
                                parseFloat(lowInputs.CO) > 0.2
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              CO：{lowInputs.CO || "--"}
                            </li>
                            <li
                              className={
                                parseFloat(lowInputs.HC) > 50
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              HC：{lowInputs.HC || "--"}
                            </li>
                            <li>NO：{lowInputs.NO || "--"}</li>
                            <li>CO₂：{lowInputs.CO2 || "--"}</li>
                            <li
                              className={
                                parseFloat(lowInputs.O2) > 6
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              O₂：{lowInputs.O2 || "--"}
                            </li>
                            <li>λ：{lowInputs.λ || "--"}</li>
                          </ul>
                          {(() => {
                            const { qualified, reasons } =
                              getIdleCheckResult(lowInputs);
                            return !qualified ? (
                              <div className="mt-2 text-xs text-red-400">
                                不合格原因：
                                <ul className="list-disc ml-5">
                                  {reasons.map((r, i) => (
                                    <li key={i}>{r}</li>
                                  ))}
                                </ul>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      </div>

                      <button
                        onClick={resetAll}
                        className="w-full my-4 bg-gradient-to-br from-blue-400 to-blue-600 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                      >
                        重新测试
                      </button>
                      <button
                        onClick={handleSubmitDiagnosis}
                        className="w-full bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                      >
                        生成诊断报告
                      </button>
                      <button
                        className="w-full my-4 bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                        onClick={() => {
                          const reportData = {
                            reportNumber: "1013907", // 或者从后端获取
                            reportDate: new Date()
                              .toISOString()
                              .slice(0, 19)
                              .replace("T", " "),
                            vehicle: {
                              plate: selectedPlate,
                              vin: fieldsBefore.vin,
                              model: fieldsBefore.model,
                              registerDate: fieldsBefore.year,
                              mileage: fieldsBefore.mileage,
                              fuelType: fieldsBefore.energy,
                              inspectionCompany:
                                repairLevelDetails?.enterpriseName || "",
                            },
                            highSpeed: {
                              CO: Number(highInputs.CO),
                              HC: Number(highInputs.HC),
                              NO: Number(highInputs.NO),
                              CO2: Number(highInputs.CO2),
                              O2: Number(highInputs.O2),
                              lambda: Number(highInputs.λ),
                            },
                            lowSpeed: {
                              CO: Number(lowInputs.CO),
                              HC: Number(lowInputs.HC),
                              NO: Number(lowInputs.NO),
                              CO2: Number(lowInputs.CO2),
                              O2: Number(lowInputs.O2),
                              lambda: Number(lowInputs.λ),
                            },
                            resultText: result,
                          };
                          generateExhaustReportPdf(reportData);
                        }}
                      >
                        下载 PDF 诊断结果
                      </button>
                      <div className="w-full mt-6 text-sm text-gray-400 text-center">
                        AI 诊断结果：{result}
                      </div>
                    </div>
                  )
                ) : null}
                {/* 高怠速检测面板 */}
                {modalStatus === "highIdleThrottle" && (
                  <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h3 className="text-2xl font-bold">
                      <span className="text-base text-white mt-2 text-center">
                        高怠速检测中，根据不同车型将转速保持在2000~3500之间
                      </span>
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-left text-sm">
                      <div>CO：{highInputs.CO || "--"}</div>
                      <div>HC：{highInputs.HC || "--"}</div>
                      <div>NO：{highInputs.NO || "--"}</div>
                      <div>CO₂：{highInputs.CO2 || "--"}</div>
                      <div>O₂：{highInputs.O2 || "--"}</div>
                      <div>λ：{highInputs.λ || "--"}</div>
                    </div>
                    <div className="text-6xl font-bold text-blue-600">
                      {countdown}
                    </div>
                    <button
                      onClick={async () => {
                        if (serialPort) {
                          try {
                            const writer = serialPort.writable.getWriter();
                            await writer.write(new Uint8Array([0x02]));
                            writer.releaseLock();
                            console.log("已发送关泵命令 0x02");
                          } catch (error) {
                            console.error("发送关泵命令失败:", error);
                            alert("发送关泵命令失败，请重试");
                          }
                        } else {
                          alert("串口未连接，无法发送关泵命令");
                        }
                        resetAll();
                      }}
                      className="w-full mt-4 bg-gradient-to-br from-cyan-500 to-cyan-700 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                    >
                      关泵
                    </button>
                  </div>
                )}
                {/* 准备低怠速倒计时 */}
                {modalStatus === "prepareLowIdle" && (
                  <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h3 className="text-2xl font-bold">
                      <span className="text-base text-white mt-2 text-center">
                        准备低怠速检测，倒计时15秒
                      </span>
                    </h3>
                    <div className="text-6xl font-bold text-blue-600">
                      {countdown}
                    </div>
                    <button
                      onClick={async () => {
                        if (serialPort) {
                          try {
                            const writer = serialPort.writable.getWriter();
                            await writer.write(new Uint8Array([0x02]));
                            writer.releaseLock();
                            console.log("已发送关泵命令 0x02");
                          } catch (error) {
                            console.error("发送关泵命令失败:", error);
                            alert("发送关泵命令失败，请重试");
                          }
                        } else {
                          alert("串口未连接，无法发送关泵命令");
                        }
                        resetAll();
                      }}
                      className="w-full mt-4 bg-gradient-to-br from-cyan-500 to-cyan-700 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                    >
                      关泵
                    </button>
                  </div>
                )}
                {/* 低怠速检测面板 */}
                {modalStatus === "releaseThrottleIdle" && (
                  <div className="flex flex-col items-center justify-center space-y-6 text-center">
                    {/* 高怠速检测历史值 */}
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">
                        高怠速检测值（已采集）
                      </h3>
                      <div className="grid grid-cols-2 gap-2 text-left text-sm bg-[#18184a] rounded-lg p-4 mb-4">
                        <div>CO：{highInputs.CO || "--"}</div>
                        <div>HC：{highInputs.HC || "--"}</div>
                        <div>NO：{highInputs.NO || "--"}</div>
                        <div>CO₂：{highInputs.CO2 || "--"}</div>
                        <div>O₂：{highInputs.O2 || "--"}</div>
                        <div>λ：{highInputs.λ || "--"}</div>
                      </div>
                    </div>

                    {/* 低怠速检测实时值 */}
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2 ">
                        低怠速检测中
                      </h3>
                      <div className="grid grid-cols-2 gap-2 text-left text-sm bg-[#18184a] rounded-lg  p-4">
                        <div>CO：{lowInputs.CO || "--"}</div>
                        <div>HC：{lowInputs.HC || "--"}</div>
                        <div>NO：{lowInputs.NO || "--"}</div>
                        <div>CO₂：{lowInputs.CO2 || "--"}</div>
                        <div>O₂：{lowInputs.O2 || "--"}</div>
                        <div>λ：{lowInputs.λ || "--"}</div>
                      </div>
                      <div className="text-6xl font-bold text-blue-600 mt-4">
                        {countdown}
                      </div>
                      <button
                        onClick={async () => {
                          if (serialPort) {
                            try {
                              const writer = serialPort.writable.getWriter();
                              await writer.write(new Uint8Array([0x02]));
                              writer.releaseLock();
                              console.log("已发送关泵命令 0x02");
                            } catch (error) {
                              console.error("发送关泵命令失败:", error);
                              alert("发送关泵命令失败，请重试");
                            }
                          } else {
                            alert("串口未连接，无法发送关泵命令");
                          }
                          resetAll();
                        }}
                        className="w-full mt-4 bg-gradient-to-br from-cyan-500 to-cyan-700 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                      >
                        关泵
                      </button>
                    </div>
                  </div>
                )}
                {/* 准备高怠速倒计时 */}
                {modalStatus === "prepareHighIdle" && (
                  <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h3 className="text-2xl font-bold">
                      <span className="text-base text-white mt-2 text-center">
                        请准备高怠速检测，根据不同车型将转速保持在2000~3500之间
                      </span>
                    </h3>
                    <div className="text-6xl font-bold text-blue-600">
                      {countdown}
                    </div>
                    <button
                      onClick={async () => {
                        if (serialPort) {
                          try {
                            const writer = serialPort.writable.getWriter();
                            await writer.write(new Uint8Array([0x02]));
                            writer.releaseLock();
                            console.log("已发送关泵命令 0x02");
                          } catch (error) {
                            console.error("发送关泵命令失败:", error);
                            alert("发送关泵命令失败，请重试");
                          }
                        } else {
                          alert("串口未连接，无法发送关泵命令");
                        }
                        resetAll();
                      }}
                      className="w-full mt-4 bg-gradient-to-br from-cyan-500 to-cyan-700 text-white px-6 py-3 rounded-lg hover:brightness-125 transition"
                    >
                      关泵
                    </button>
                  </div>
                )}
                {modalStatus === "dieselPreCheck" && (
                  <DieselDetectionPreparationPanel
                    resetAll={resetAll}
                    navigate={navigate}
                    setModalStatus={setModalStatus}
                    detectionType={detectionType}
                    serialPort={serialPort}
                  />
                )}
                {modalStatus === "dieselStandardComplete" && (
                  <DieselStandardCompletePanel
                    setModalStatus={setModalStatus}
                    detectionType={detectionType}
                    serialPort={serialPort}
                    dieselCompleteCountdown={dieselCompleteCountdown}
                  />
                )}
                {modalStatus === "dieselMeasurementComplete" && (
                  <DieselMeasurementCompletePanel
                    dieselMeasurementCountdown={dieselMeasurementCountdown}
                    setDieselMeasurementCountdown={
                      setDieselMeasurementCountdown
                    }
                    dieselMeasurementDone={dieselMeasurementDone}
                    setDieselMeasurementDone={setDieselMeasurementDone}
                    isThrottleDownPhase={isThrottleDownPhase}
                    setIsThrottleDownPhase={setIsThrottleDownPhase}
                    detectionType={detectionType}
                    smokeKValues={smokeKValues}
                    resetAll={resetAll}
                    setModalStatus={setModalStatus}
                    selectedPlate={selectedPlate}
                    navigate={navigate}
                    result={result}
                    highInputs={highInputs}
                    lowInputs={lowInputs}
                    repairLevelDetails={repairLevelDetails}
                  />
                )}
              </div>
            )}
            {/* 操作按钮 */}
            <div
              className="flex flex-col space-y-4 w-[200px]"
              style={{ display: startedDetection ? "none" : "flex" }}
            >
              {!startedDetection && (
                <>
                  {(selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy) !== "柴油车" && (
                    <button
                      onClick={async () => {
                        if (!selectedPlate) {
                          alert("请选择车牌号后再开始检测");
                          return;
                        }
                        setStartedDetection(true);
                        try {
                          // 设置开始检测状态为true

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
                            if (energy === "汽油车") {
                              // 汽油车发送数据 02 到串口
                              //     const writer = port.writable.getWriter();
                              //     const data = new Uint8Array([0x02]);
                              //     await writer.write(data);
                              //     writer.releaseLock();

                              setShowModal(true);
                              setModalStatus("prepSafety");
                              setCurrentStep(0);
                            } else if (energy === "柴油车") {
                              setModalStatus("dieselPreCheck");
                              setShowModal(true);
                            } else {
                              setShowModal(true);
                              setCurrentStep(0);
                            }
                          } else {
                            // 其他能源类型可在此扩展
                          }
                        } catch (error) {
                          console.error("串口打开失败:", error);
                          alert(error);
                          resetAll();
                        }
                      }}
                      className="flex flex-col items-center justify-center bg-gradient-to-br from-[#3ED4F3] to-[#38A4F3] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                    >
                      尾气检测
                    </button>
                  )}
                  <button
                    onClick={async () => {
                      if (!selectedPlate) {
                        alert("请选择车牌号后再开始检测");
                        return;
                      }
                      navigate("/obd-detection");
                    }}
                    className="flex flex-col items-center justify-center bg-gradient-to-br from-[#FFCB52] to-[#FFB200] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                  >
                    OBD检测
                  </button>
                  {(selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy) === "柴油车" && (
                    <>
                      <button
                        onClick={async () => {
                          if (!selectedPlate)
                            return alert("请选择车牌号后再开始检测");
                          setStartedDetection(true);

                          try {
                            if (serialPort) {
                              try {
                                await releaseReader();
                                await releaseWriter();
                                await serialPort.close();
                              } catch (e) {
                                console.warn("关闭串口失败:", e);
                              }
                              setSerialPort(null);
                            }

                            const port = await navigator.serial.requestPort();
                            await port.open({ baudRate: 9600 });
                            setSerialPort(port);

                            setModalStatus("dieselPreCheck");
                            setShowModal(true);
                            setDetectionType("smoke");
                            await handleDieselStartDetection();
                          } catch (error) {
                            console.error("串口打开失败:", error);
                            alert(error);
                            resetAll();
                          }
                        }}
                        className="flex flex-col items-center justify-center bg-gradient-to-br from-[#34D399] to-[#059669] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                      >
                        烟度检测
                      </button>

                      <button
                        onClick={async () => {
                          if (!selectedPlate) {
                            alert("请选择车牌号后再开始检测");
                            return;
                          }
                          setStartedDetection(true);

                          try {
                            if (serialPort) {
                              try {
                                await releaseReader();
                                await releaseWriter();
                                await serialPort.close();
                                console.log("已关闭之前打开的串口");
                              } catch (closeError) {
                                console.warn("关闭串口失败:", closeError);
                              }
                              setSerialPort(null);
                            }

                            const port = await navigator.serial.requestPort();
                            await port.open({ baudRate: 9600 });
                            setSerialPort(port);

                            setModalStatus("dieselPreCheck");
                            setShowModal(true);
                            setDetectionType("smoke");
                            await handleDieselStartDetection();
                          } catch (error) {
                            console.error("串口打开失败:", error);
                            alert(error);
                            resetAll();
                          }
                        }}
                        className="flex flex-col items-center justify-center bg-gradient-to-br from-[#F87171] to-[#EF4444] text-white py-4 px-2 rounded-xl hover:brightness-110 transition duration-300 shadow w-full h-[140px]"
                      >
                        氮氧检测
                      </button>
                    </>
                  )}
                </>
              )}

              {!startedDetection && (
                <button
                  onClick={() =>
                    window.history.length > 1
                      ? window.history.back()
                      : (window.location.href = "/")
                  }
                  className="px-8 py-3 bg-gradient-to-br from-[#4FD1C5] to-[#319795]  text-white rounded-xl font-semibold hover:bg-white  transition duration-300 flex-shrink-0"
                >
                  返回
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* 倒计时 页面内显示 */}
    </div>
  );
};

export default InspectionList;
