import React, { useState } from "react";
import { jsPDF } from "jspdf";
import Chart from "chart.js/auto";
import apiBase from "./env/apiBase";

function App() {
  React.useEffect(() => {
    console.log("AiChatDiagnosis 组件挂载");
    return () => {
      console.log("AiChatDiagnosis 组件卸载");
    };
  }, []);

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
  const [selectedPlate, setSelectedPlate] = useState("");
  const [repairLevelDetails, setRepairLevelDetails] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [plateOptions, setPlateOptions] = React.useState([
    { label: "请选择车牌", value: "" },
  ]);

  React.useEffect(() => {
    const fetchPlates = async () => {
      try {
        const response = await apiBase.get("/api/plates");
        if (response.data.success && Array.isArray(response.data.data)) {
          const options = response.data.data
            .map((item) => item.plate)
            .filter((plate) => plate && plate.trim() !== "")
            .map((plate) => ({ label: plate, value: plate }));
          setPlateOptions([{ label: "请选择车牌", value: "" }, ...options]);
        } else {
          console.error("获取车牌列表失败，返回数据格式错误");
        }
      } catch (error) {
        console.error("获取车牌列表异常:", error);
      }
    };
    fetchPlates();
  }, []);

  const descriptions = {
    CO: "一氧化碳浓度 (% v/v)",
    HC: "碳氢化合物浓度 (ppm)",
    NO: "氮氧化物浓度 (ppm)",
    CO2: "二氧化碳浓度 (% v/v)",
    O2: "氧气浓度 (% v/v)",
    λ: "空燃比（1 = 理论空燃比）",
  };

  const handleInputChange = (prefix) => (e) => {
    const { name, value } = e.target;
    if (prefix === "high")
      setHighInputs((prev) => ({ ...prev, [name]: value }));
    else setLowInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlateChange = (e) => {
    setSelectedPlate(e.target.value);
  };

  React.useEffect(() => {
    if (!selectedPlate) {
      setRepairLevelDetails(null);
      setHighInputs({
        CO: "",
        HC: "",
        NO: "",
        CO2: "",
        O2: "",
        λ: "",
      });
      setLowInputs({
        CO: "",
        HC: "",
        NO: "",
        CO2: "",
        O2: "",
        λ: "",
      });
      return;
    }
    const fetchRepairLevelDetails = async () => {
      try {
        console.log("调用 /api/repair-level-details，车牌号:", selectedPlate);
        const response = await apiBase.get("/api/repair-level-details", {
          params: { plate: selectedPlate },
        });
        console.log("维修登记详情接口返回数据:", response.data);
        if (response.data.success) {
          setRepairLevelDetails(response.data.data);
        } else {
          setRepairLevelDetails(null);
        }
      } catch (error) {
        console.error("获取维修登记详情失败:", error);
        setRepairLevelDetails(null);
      }
    };

    const fetchLastDetectionData = async () => {
      try {
        console.log(
          "调用 /api/repair-level-last-detection，车牌号:",
          selectedPlate
        );
        const response = await apiBase.get("/api/repair-level-last-detection", {
          params: { plate: selectedPlate },
        });
        console.log("最新检测数据接口返回数据:", response.data);
        if (response.data.success && response.data.data) {
          const lastData = response.data.data;
          setHighInputs({
            CO: lastData.highCO !== null ? String(lastData.highCO) : "",
            HC: lastData.highHC !== null ? String(lastData.highHC) : "",
            NO: lastData.highNO !== null ? String(lastData.highNO) : "",
            CO2: lastData.highCO2 !== null ? String(lastData.highCO2) : "",
            O2: lastData.highO2 !== null ? String(lastData.highO2) : "",
            λ: lastData.highLambda !== null ? String(lastData.highLambda) : "",
          });
          setLowInputs({
            CO: lastData.lowCO !== null ? String(lastData.lowCO) : "",
            HC: lastData.lowHC !== null ? String(lastData.lowHC) : "",
            NO: lastData.lowNO !== null ? String(lastData.lowNO) : "",
            CO2: lastData.lowCO2 !== null ? String(lastData.lowCO2) : "",
            O2: lastData.lowO2 !== null ? String(lastData.lowO2) : "",
            λ: lastData.lowLambda !== null ? String(lastData.lowLambda) : "",
          });
        } else {
          setHighInputs({
            CO: "",
            HC: "",
            NO: "",
            CO2: "",
            O2: "",
            λ: "",
          });
          setLowInputs({
            CO: "",
            HC: "",
            NO: "",
            CO2: "",
            O2: "",
            λ: "",
          });
        }
      } catch (error) {
        console.error("获取最新检测数据失败:", error);
        setHighInputs({
          CO: "",
          HC: "",
          NO: "",
          CO2: "",
          O2: "",
          λ: "",
        });
        setLowInputs({
          CO: "",
          HC: "",
          NO: "",
          CO2: "",
          O2: "",
          λ: "",
        });
      }
    };

    fetchRepairLevelDetails();
    fetchLastDetectionData();
  }, [selectedPlate]);

  const handleSubmit = async () => {
    if (!selectedPlate) {
      alert("请选择车牌号后再发送");
      return;
    }
    setLoading(true);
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

      const response = await apiBase.post("/api/evaluate-and-generate-pdf", {
        plate: selectedPlate,
        highSpeedInputs: highInputs,
        lowSpeedInputs: lowInputs,
        detectionData: detectionData,
        userId: localStorage.getItem("loginUser"), // 如果有用户ID，可以传递
      });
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

        await apiBase.post("/api/send-rabbitmq-message", testMessage);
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
        const saveResult = await apiBase.post("/api/ai-chat-diagnosis-pdf", {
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
    }
  };

  const handleDownloadPDF = async () => {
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
        await apiBase.post("/api/ai-chat-diagnosis-pdf", {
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
      // 延迟关闭下载状态，避免状态变化导致不必要的重新渲染
      setTimeout(() => setDownloading(false), 1000);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#080532] text-white">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full"></div>
      {/* 内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="bg-[#101040] border border-[#4c4cff] rounded-2xl p-8 shadow-lg">
          {/* 返回按钮 */}
          <button
            onClick={handleBack}
            className="mb-3 px-5 py-2 bg-[#080532] border border-[#4c4cff] text-white rounded-lg font-medium hover:bg-[#4c4cff] transition-all duration-200"
            style={{ alignSelf: "flex-start" }}
          >
            返回
          </button>
          <header className="text-center mb-4">
            <h1 className="text-2xl font-bold text-white mb-1">
              你好，我是AI车检专家。
            </h1>
            <p className="text-[#a0a0a0] text-base mb-2">
              请输入车辆尾气检测数据，AI将为你诊断结果。
            </p>
          </header>
          {/* 车牌选择模块 */}
          <div className="mb-4 flex flex-row items-center justify-center space-x-4">
            <label
              className="text-white text-base font-medium"
              htmlFor="plate-select"
              style={{ whiteSpace: "nowrap" }}
            >
              选择车牌
            </label>
            <select
              id="plate-select"
              value={selectedPlate}
              onChange={handlePlateChange}
              className="w-60 px-4 py-2 border border-[#4c4cff] rounded-lg bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#4c4cff]"
            >
              {plateOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="text-black"
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {repairLevelDetails && (
            <div className="mb-4 p-4 bg-[#101040] border border-[#4c4cff] rounded-lg text-white">
              <h3 className="text-lg font-semibold mb-2">车辆登记信息</h3>
              <p>
                登记时间:{" "}
                {new Date(repairLevelDetails.createdAt).toLocaleString()}
              </p>
              <p>车主姓名: {repairLevelDetails.ownerName || "-"}</p>
              <p>车主联系方式: {repairLevelDetails.ownerContact || "-"}</p>
              <p>车牌颜色: {repairLevelDetails.plateColor || "-"}</p>
              <p>燃料类型: {repairLevelDetails.energyType || "-"}</p>
              <p>企业名称: {repairLevelDetails.enterpriseName || "-"}</p>
              <p>工商登记号: {repairLevelDetails.enterpriseRegNo || "-"}</p>
            </div>
          )}
          <div className="space-y-6">
            {[
              {
                title: "高怠速输入",
                description:
                  "高怠速指发动机在相对较高怠速（约2000 RPM）状态下的尾气排放数据，用于检测燃烧效率。",
                inputs: highInputs,
                prefix: "high",
              },
              {
                title: "低怠速输入",
                description:
                  "低怠速指发动机在低怠速（约800 RPM）状态下的尾气排放数据，用于检测怠速运行状态下的排放表现。",
                inputs: lowInputs,
                prefix: "low",
              },
            ].map((section) => (
              <section
                key={section.prefix}
                className="bg-[#101040] border border-[#4c4cff] rounded-lg p-6 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-white mb-2">
                  {section.title}
                </h2>
                <p className="text-[#a0a0a0] text-sm mb-4">
                  {section.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.keys(section.inputs).map((key) => (
                    <input
                      key={`${section.prefix}-${key}`}
                      name={key}
                      value={section.inputs[key]}
                      onChange={handleInputChange(section.prefix)}
                      placeholder={`${key} (${descriptions[key]})`}
                      className="bg-transparent border-b-2 border-[#4c4cff] text-white px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-[#4c4cff]"
                    />
                  ))}
                </div>
              </section>
            ))}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full py-3 rounded-lg transition-all duration-300 font-semibold text-lg shadow ${
                loading
                  ? "bg-gray-400 cursor-not-allowed text-gray-200"
                  : "bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center space-x-2">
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
                  <span>诊断中，请稍候...</span>
                </span>
              ) : (
                "发送"
              )}
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (!result || downloading) return;
                handleDownloadPDF();
              }}
              className={`w-full py-3 rounded-lg mt-4 transition-all duration-300 font-semibold text-lg shadow ${
                !result || downloading
                  ? "bg-gray-400 cursor-not-allowed text-gray-200"
                  : "bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white"
              }`}
              disabled={!result || downloading}
            >
              {downloading ? "正在生成PDF..." : "下载PDF诊断结果"}
            </button>
            <div
              className={`bg-[#101040] border border-[#4c4cff] rounded-lg p-4 mt-2 text-[#a0a0a0]`}
            >
              <pre className="whitespace-pre-wrap text-lg font-medium">
                🧠 AI 诊断结果：{result || "——"}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
