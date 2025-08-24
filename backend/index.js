const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const axios = require("axios");
const fs = require("fs").promises;
const http = require("http");
const WebSocket = require("ws");
// ✅ 中间件要在所有路由之前设置！
const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// 引入 RabbitMQ 发送模块
const { sendMessage } = require("./rabbitmqSender");

const { autoDetect } = require("@serialport/bindings-cpp");
const SerialPort = require("serialport");
const Readline = require("@serialport/parser-readline");

const PDFDocument = require("pdfkit");
const streamBuffers = require("stream-buffers");

// 阿里云短信 SDK（新版 Tea DSL 风格）
const dysmsapi20170525 = require("@alicloud/dysmsapi20170525");
const OpenApi = require("@alicloud/openapi-client");
const Util = require("@alicloud/tea-util");

// 简单内存存储验证码（建议生产环境使用 Redis）
const smsCodeStore = new Map();

// 阿里云短信配置
const accessKeyId = "LTAI5tGKKr2FDoD1g4qPFHuY";
const accessKeySecret = "whudvpRfKJuItwA5mfx9Cxauu4tQ6s";
const signName = "宁波云治汇科技";
const templateCode = "SMS_487390417";

// 初始化短信客户端
function createClient() {
  const config = new OpenApi.Config({
    accessKeyId: accessKeyId,
    accessKeySecret: accessKeySecret,
  });
  config.endpoint = "dysmsapi.aliyuncs.com";
  return new dysmsapi20170525.default(config);
}

const PORT = 4000;

// 创建HTTP服务器并绑定Express应用
const server = http.createServer(app);

const allowedOriginsEnv =
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:3000,https://www.motortestai.com,https://www.motortestai.com:3000";
const allowedOrigins = allowedOriginsEnv
  .split(",")
  .map((origin) => origin.trim());

const wss = new WebSocket.Server({ server, path: "/wss" });

// 存储所有连接的客户端
const clients = new Set();

wss.on("connection", (ws, request) => {
  // 临时取消origin检查，允许所有连接，方便排查
  /*
  const origin = request.headers.origin;
  if (allowedOrigins.indexOf(origin) === -1) {
    console.warn("拒绝WebSocket连接，origin不允许:", origin);
    ws.close(1008, "Origin not allowed");
    return;
  }
  */

  clients.add(ws);
  console.log("WebSocket客户端已连接，当前连接数:", clients.size);

  ws.on("close", () => {
    clients.delete(ws);
    console.log("WebSocket客户端已断开，当前连接数:", clients.size);
  });

  ws.on("error", (error) => {
    console.error("WebSocket错误:", error);
  });
});

// 新增接口：接收前端消息并发送到 RabbitMQ
app.post("/api/send-rabbitmq-message", async (req, res) => {
  try {
    const message = req.body;
    const sendResult = await sendMessage(message);
    if (sendResult.success) {
      res.json({ success: true, message: "消息已发送到 RabbitMQ" });
    } else {
      res.status(500).json({ success: false, message: sendResult.error });
    }
  } catch (error) {
    console.error("发送 RabbitMQ 消息失败:", error);
    res.status(500).json({ success: false, message: "发送消息失败" });
  }
});

// 删除重复声明的allowedOriginsEnv和allowedOrigins，保留第一次声明

app.use(
  cors({
    origin: function (origin, callback) {
      console.log("CORS origin check, request origin:", origin);
      if (!origin) return callback(null, true); // 允许非浏览器请求如Postman
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, origin);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use((req, res, next) => {
  console.log(`请求路径: ${req.path}`);
  next();
});

let latestAiDiagnosisResult = ""; // 新增：缓存最新 AI 诊断结果

async function askDeepSeek(question) {
  try {
    const response = await axios.post(
      "https://api.deepseek.com/chat/completions",
      {
        model: "deepseek-chat", // 或 "deepseek-reasoner"，视你购买的模型而定
        messages: [
          {
            role: "system",
            content:
              "你是一位专业、友好的汽车排放诊断助手，请根据问题生成诊断说明。",
          },
          { role: "user", content: question },
        ],
        stream: false,
      },
      {
        headers: {
          Authorization: "Bearer sk-32be2866f54a4b669414f94f1fcd2504",
          "Content-Type": "application/json",
        },
        timeout: 0,
      }
    );

    let fullReply = response.data.choices[0].message.content;
    console.log("\n🤖 DeepSeek 完整回复：\n" + fullReply + "\n");

    // 删除 <think> 标签及其内容（防止 hallucination）
    fullReply = fullReply.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

    // 缓存最新结果
    latestAiDiagnosisResult = fullReply;

    // 通过 WebSocket 推送给所有连接的客户端
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: "aiDiagnosis", data: fullReply }));
      }
    });

    return fullReply;
  } catch (error) {
    console.error(
      "请求 DeepSeek 失败：",
      error.response?.data || error.message
    );
    return "无法获取诊断说明。";
  }
}

function parseCondition(condition) {
  if (typeof condition === "string") {
    if (condition.includes("±")) {
      const [base, deviation] = condition.split("±").map(parseFloat);
      return { type: "range", base, deviation };
    } else if (/^[<>]=?[-\d.]+$/.test(condition)) {
      const operator = condition.match(/[<>]=?/)[0];
      const value = parseFloat(condition.slice(operator.length));
      return { type: "comparison", operator, value };
    } else {
      return { type: "exact", value: parseFloat(condition) };
    }
  } else if (
    typeof condition === "object" &&
    condition !== null &&
    condition.type
  ) {
    return condition;
  } else {
    console.error("Invalid condition type:", condition);
    return { type: "invalid" };
  }
}

function evaluateCondition(input, condition, variable) {
  let result;
  switch (condition.type) {
    case "comparison":
      switch (condition.operator) {
        case "<=":
          result = input <= condition.value;
          break;
        case ">=":
          result = input >= condition.value;
          break;
        case "<":
          result = input < condition.value;
          break;
        case ">":
          result = input > condition.value;
          break;
      }
      break;
    case "range":
      result =
        input >= condition.base - condition.deviation &&
        input <= condition.base + condition.deviation;
      break;
    case "exact":
      result = Math.abs(input - condition.value) < 1e-6;
      break;
  }
  if (result) {
    return `${variable}: 输入值 = ${input}, 条件 = ${JSON.stringify(
      condition
    )}, 匹配 = true`;
  }
  return null;
}

function getUserInputs(inputs) {
  return {
    CO: parseFloat(inputs.CO),
    HC: parseFloat(inputs.HC),
    NO: parseFloat(inputs.NO),
    CO2: parseFloat(inputs.CO2),
    O2: parseFloat(inputs.O2),
    λ: parseFloat(inputs.λ),
  };
}

app.delete(
  "/api/stores/:storeId/device-serial-numbers/:serialNumber",
  async (req, res) => {
    const { storeId, serialNumber } = req.params;
    // 从数据库找出该门店，移除 serialNumber
    const store = await Store.findById(storeId);
    store.deviceSerialNumbers = store.deviceSerialNumbers.filter(
      (num) => num !== serialNumber
    );
    await store.save();
    res.json({ success: true });
  }
);

// 车辆尾气诊断及生成PDF接口
app.post("/api/evaluate-and-generate-pdf", async (req, res) => {
  console.log("Received data for evaluation and PDF generation:", req.body);

  try {
    // 读取分类故障详情文件
    const data = await fs.readFile("Classified_Fault_Details.json", "utf8");
    const json = JSON.parse(data);

    // 获取并处理高、低怠速输入数据
    const highSpeedInputs = getUserInputs(req.body.highSpeedInputs);
    const lowSpeedInputs = getUserInputs(req.body.lowSpeedInputs);

    console.log("Processed highSpeedInputs:", highSpeedInputs);
    console.log("Processed lowSpeedInputs:", lowSpeedInputs);

    let matchFound = false; // 用于标记是否找到匹配的故障类型
    let results = []; // 存储匹配结果

    // 遍历 JSON 数据，检查是否有与输入数据匹配的故障项
    Object.entries(json).forEach(([key, entries]) => {
      let outputBuffer = []; // 存储匹配结果的输出
      let keyHasMatches = false; // 用于标记当前故障项是否有匹配

      entries.some((item) => {
        let itemMatches = true;

        // 检查高怠速数据是否匹配
        Object.keys(highSpeedInputs).forEach((k) => {
          if (item["高怠速数据"][k]) {
            const condition = parseCondition(item["高怠速数据"][k]);
            const result = evaluateCondition(
              highSpeedInputs[k],
              condition,
              `高怠速数据 ${k}`
            );
            if (!result) {
              itemMatches = false;
            } else {
              outputBuffer.push(result);
            }
          }
        });

        // 检查低怠速数据是否匹配
        Object.keys(lowSpeedInputs).forEach((k) => {
          if (item["低怠速数据"][k]) {
            const condition = parseCondition(item["低怠速数据"][k]);
            const result = evaluateCondition(
              lowSpeedInputs[k],
              condition,
              `低怠速数据 ${k}`
            );
            if (!result) {
              itemMatches = false;
            } else {
              outputBuffer.push(result);
            }
          }
        });

        // 如果匹配成功，添加到结果中
        if (itemMatches) {
          keyHasMatches = true;
          results.push({ fault: key, details: outputBuffer });
          return true; // 匹配成功后终止循环
        }
        return false;
      });

      if (keyHasMatches) {
        matchFound = true;
      }
    });

    // 如果没有找到匹配的结果
    if (!matchFound) {
      const responseData = { message: "数据库中没有相关类型" };
      console.log(
        "Sending response to frontend:\n",
        JSON.stringify(responseData, null, 2)
      );
      return res.json(responseData);
    }

    // 如果找到匹配的故障，生成详细的诊断说明
    const firstResult = results[0];
    const faultDescription = firstResult.fault
      .replace(/^\d+\./, "")
      .replace(/。$/, "");

    // 提取高怠速和低怠速数据的具体数值
    const highData = firstResult.details
      .filter((line) => line.startsWith("高怠速数据"))
      .map((line) => {
        const match = line.match(/^高怠速数据 (\w+): 输入值 = ([^,]+)/);
        return match ? `${match[1]}: ${match[2]}` : null;
      })
      .filter(Boolean)
      .join("、");

    const lowData = firstResult.details
      .filter((line) => line.startsWith("低怠速数据"))
      .map((line) => {
        const match = line.match(/^低怠速数据 (\w+): 输入值 = ([^,]+)/);
        return match ? `${match[1]}: ${match[2]}` : null;
      })
      .filter(Boolean)
      .join("、");

    // 生成诊断说明的总结部分
    const summary =
      `请根据以下汽车尾气排放数据，分析车辆发动机在高怠速（约2000 RPM）和低怠速（约800 RPM）下的排放情况，并根据检测结果“${faultDescription}”，生成一段专业、面向车主的诊断说明。

说明：
- CO: 一氧化碳浓度 (% v/v)，反映燃烧不完全程度；
- HC: 碳氢化合物浓度 (ppm)，代表未燃烧燃料的排放；
- NO: 氮氧化物浓度 (ppm)，与燃烧温度和效率相关；
- CO2: 二氧化碳浓度 (% v/v)，是燃烧产物，含量高通常表示燃烧充分；
- O2: 氧气浓度 (% v/v)，反映混合气燃烧后的剩余氧含量；
- λ（空燃比）: 表示空气与燃油的比例，1 为理论最佳空燃比；

高怠速排放数据：
${highData}

低怠速排放数据：
${lowData}

检测结果：${faultDescription}

要求：说明内容简洁明了，语气友好，语言面向普通用户。`.trim();

    // 向 DeepSeek AI 请求诊断说明
    const aiExplanation = await askDeepSeek(summary);

    // 生成 PDF 文档
    const doc = new PDFDocument();
    const bufferStream = new streamBuffers.WritableStreamBuffer();

    doc.pipe(bufferStream);

    doc.fontSize(18).text("AI 车辆诊断报告", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`车牌号: ${req.body.plate || "未选择"}`);
    doc.moveDown();

    doc.fontSize(14).text("诊断说明：");
    doc.fontSize(12).text(aiExplanation);
    doc.moveDown();

    doc.fontSize(14).text("高怠速排放数据：");
    doc.fontSize(12).text(highData);
    doc.moveDown();

    doc.fontSize(14).text("低怠速排放数据：");
    doc.fontSize(12).text(lowData);
    doc.moveDown();

    doc.fontSize(14).text("检测结果：");
    doc.fontSize(12).text(faultDescription);
    doc.end();

    bufferStream.on("finish", async () => {
      console.log("PDF 生成完成，触发 finish 事件");
      const pdfBuffer = bufferStream.getContents();

      // 保存 PDF 到数据库
      const newPdfRecord = new AiChatDiagnosisPdf({
        userId: req.body.userId,
        pdfContent: pdfBuffer,
      });

      // 返回诊断结果和 PDF 记录 ID
      res.json({
        results,
        summary,
        aiExplanation,
        pdfId: newPdfRecord._id,
      });
    });

    // 新增：保存检测数据到 repairlevels 的 detectionData 数组
    if (req.body.highSpeedInputs && req.body.lowSpeedInputs) {
      const detectionEntry = {
        highCO: req.body.highSpeedInputs.CO
          ? Number(req.body.highSpeedInputs.CO)
          : null,
        highHC: req.body.highSpeedInputs.HC
          ? Number(req.body.highSpeedInputs.HC)
          : null,
        highNO: req.body.highSpeedInputs.NO
          ? Number(req.body.highSpeedInputs.NO)
          : null,
        highCO2: req.body.highSpeedInputs.CO2
          ? Number(req.body.highSpeedInputs.CO2)
          : null,
        highO2: req.body.highSpeedInputs.O2
          ? Number(req.body.highSpeedInputs.O2)
          : null,
        highLambda: req.body.highSpeedInputs.λ
          ? Number(req.body.highSpeedInputs.λ)
          : null,
        lowCO: req.body.lowSpeedInputs.CO
          ? Number(req.body.lowSpeedInputs.CO)
          : null,
        lowHC: req.body.lowSpeedInputs.HC
          ? Number(req.body.lowSpeedInputs.HC)
          : null,
        lowNO: req.body.lowSpeedInputs.NO
          ? Number(req.body.lowSpeedInputs.NO)
          : null,
        lowCO2: req.body.lowSpeedInputs.CO2
          ? Number(req.body.lowSpeedInputs.CO2)
          : null,
        lowO2: req.body.lowSpeedInputs.O2
          ? Number(req.body.lowSpeedInputs.O2)
          : null,
        lowLambda: req.body.lowSpeedInputs.λ
          ? Number(req.body.lowSpeedInputs.λ)
          : null,
        nitrogenOxides: req.body.nitrogenOxides
          ? Number(req.body.nitrogenOxides)
          : null,
        dieselSmoke: req.body.dieselSmoke ? Number(req.body.dieselSmoke) : null,
        engineCoolantTemp: req.body.engineCoolantTemp
          ? Number(req.body.engineCoolantTemp)
          : null,
        detectionTime: new Date(),
      };

      await RepairLevel.updateOne(
        { plate: req.body.plate },
        { $push: { detectionData: detectionEntry } }
      );
    }
  } catch (error) {
    console.error("Error processing evaluation and PDF generation:", error);
    res
      .status(500)
      .send("Error processing evaluation and PDF generation: " + error.message);
  }
});

// 发送短信
async function sendSms(phone, code) {
  const client = createClient();
  const sendReq = new dysmsapi20170525.SendSmsRequest({
    phoneNumbers: phone,
    signName: signName,
    templateCode: templateCode,
    templateParam: JSON.stringify({ code: code }),
  });

  const runtime = new Util.RuntimeOptions({});
  try {
    const result = await client.sendSmsWithOptions(sendReq, runtime);
    console.log(
      "✅ 阿里云短信返回结果：",
      JSON.stringify(result.body, null, 2)
    );
    return result;
  } catch (err) {
    console.error("❌ sendSms() 执行失败:", err?.message || err);
    throw err;
  }
}

// 发送短信验证码接口
app.post("/api/send-sms-code", async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ success: false, message: "手机号不能为空" });
  }
  // 生成6位随机验证码
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  try {
    await sendSms(phone, code);
    // 存储验证码和过期时间（5分钟后过期）
    smsCodeStore.set(phone, { code, expires: Date.now() + 5 * 60 * 1000 });
    res.json({ success: true, message: "验证码发送成功" });
  } catch (err) {
    res.status(500).json({ success: false, message: "验证码发送失败" });
  }
});

// 连接 MongoDB
mongoose.connect("mongodb://localhost:27017/vehicle-management", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on("error", (err) => console.error("MongoDB 连接错误:", err));
db.once("open", () => {
  console.log("已连接到 MongoDB 数据库");
});

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, default: "user" }, // 新增角色字段，默认普通用户，改为vip
  createdAt: { type: Date, default: Date.now }, // 新增注册时间字段，默认当前时间
  enterpriseName: { type: String }, // 新增企业名称字段，非必填
  enterpriseRegNo: { type: String }, // 新增企业工商登记号字段，非必填
});
const User = mongoose.model("User", userSchema);

// 定义维修登记模型

const repairLevelSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  syncIM: { type: Boolean, default: false },
  plateFirstChar: String, // 新增车牌号第一个汉字字段
  plate: String,
  plateColor: String,
  vin: String,
  engineNo: String,
  model: String,
  brand: String,
  factoryDate: String,
  usage: String,
  inspectionNo: String,
  year: String,
  mileage: String,
  energyType: String,
  driveType: String,
  maxWeight: String,
  firstRegisterDate: String,
  engineDisplacement: String,
  orderNumber: String,
  ownerName: String, // 新增车主姓名字段
  ownerContact: String, // 新增车主联系方式字段
  province: String, // 新增车辆所在地省
  city: String, // 新增车辆所在地市
  district: String, // 新增车辆所在地区
  emissionStandard: String, // 新增排放标准字段
  detectionData: [
    {
      highCO: Number,
      highHC: Number,
      highNO: Number,
      highCO2: Number,
      highO2: Number,
      highLambda: Number,
      lowCO: Number,
      lowHC: Number,
      lowNO: Number,
      lowCO2: Number,
      lowO2: Number,
      lowLambda: Number,
      nitrogenOxides: Number,
      dieselSmoke: Number,
      engineCoolantTemp: Number,
      detectionTime: Date,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});
const RepairLevel = mongoose.model("RepairLevel", repairLevelSchema);

// 维修登记保存接口

app.post("/api/repair-level-register", async (req, res) => {
  try {
    const repairData = req.body;
    let userId = repairData.userId;
    if (!userId && repairData.phone) {
      // 根据手机号查找用户ID
      const user = await User.findOne({ phone: repairData.phone });
      if (!user) {
        return res.status(400).json({ success: false, message: "用户不存在" });
      }
      userId = user._id;
    }
    if (!userId) {
      return res.status(400).json({ success: false, message: "缺少用户标识" });
    }
    repairData.userId = userId;

    // 自动生成订单号，格式：RL + 时间戳（毫秒）
    repairData.orderNumber = "RL" + Date.now();

    // 新增车牌号第一个汉字字段
    if (repairData.plateFirstChar) {
      repairData.plateFirstChar = repairData.plateFirstChar;
    }

    // 新增车主姓名和联系方式字段
    if (repairData.ownerName) {
      repairData.ownerName = repairData.ownerName;
    }
    if (repairData.ownerContact) {
      repairData.ownerContact = repairData.ownerContact;
    }
    // 新增车辆所在地字段
    if (repairData.province) {
      repairData.province = repairData.province;
    }
    if (repairData.city) {
      repairData.city = repairData.city;
    }
    if (repairData.district) {
      repairData.district = repairData.district;
    }
    // 新增排放标准字段
    if (repairData.emissionStandard) {
      repairData.emissionStandard = repairData.emissionStandard;
    }
    // 新增燃油类型字段
    if (repairData.energyType) {
      repairData.energyType = repairData.energyType;
    }

    const newRepair = new RepairLevel(repairData);
    await newRepair.save();
    res.json({
      success: true,
      message: "维修登记保存成功",
      orderNumber: repairData.orderNumber,
    });
  } catch (err) {
    console.error("维修登记保存异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.post("/api/register", async (req, res) => {
  const { phone, name, password, code, enterpriseName, enterpriseRegNo } =
    req.body;
  console.log("收到注册请求，参数：", req.body);
  if (!phone || !name || !password) {
    console.log("参数不完整");
    return res.status(400).json({ success: false, message: "参数不完整" });
  }

  // 测试阶段跳过验证码校验
  const record = smsCodeStore.get(phone);
  console.log("验证码记录：", record);
  if (!record || record.code !== code || record.expires < Date.now()) {
    console.log("验证码错误或已过期");
    return res
      .status(400)
      .json({ success: false, message: "验证码错误或已过期" });
  }

  try {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      console.log("手机号已注册");
      return res.status(409).json({ success: false, message: "手机号已注册" });
    }
    let role = "user";
    let userData = { phone, name, password, role };
    if (enterpriseName && enterpriseRegNo) {
      role = "enterprise_user";
      userData = {
        phone,
        name,
        password,
        role,
        enterpriseName,
        enterpriseRegNo,
      };
    }
    const newUser = new User(userData);
    await newUser.save();
    smsCodeStore.delete(phone);
    console.log("注册成功，用户已保存");
    res.json({ success: true, message: "注册成功" });
  } catch (err) {
    console.error("注册异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

const jwt = require("jsonwebtoken");
const JWT_SECRET = "your_jwt_secret_key"; // 请替换为安全的密钥

// 登录接口
app.post("/api/login", async (req, res) => {
  const { phone, password } = req.body;
  try {
    const user = await User.findOne({ phone, password });
    if (user) {
      // 生成 JWT token，包含角色信息
      const token = jwt.sign(
        { id: user._id, phone: user.phone, role: user.role },
        JWT_SECRET,
        {
          expiresIn: "1h",
        }
      );
      res.json({
        success: true,
        message: "登录成功",
        name: user.name,
        token,
        role: user.role, // 额外返回角色字段，方便前端使用
      });
    } else {
      res.status(401).json({ success: false, message: "手机号或密码错误" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 重置密码接口
app.post("/api/reset-password", async (req, res) => {
  const { phone, name, password } = req.body;
  try {
    const user = await User.findOne({ phone, name });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "用户不存在或信息不匹配" });
    }
    user.password = password;
    await user.save();
    res.json({ success: true, message: "密码重置成功" });
  } catch (err) {
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 查询维修登记列表接口，根据车牌号查询
app.get("/api/repair-levels", async (req, res) => {
  console.log("收到 /api/repair-levels 请求，查询参数：", req.query);
  try {
    const { plate, page = 1, pageSize = 10 } = req.query;
    let query = {};
    if (plate) {
      const normalized = plate.trim();
      query.plate = { $regex: `^${normalized}$`, $options: "i" }; // 宽松匹配
    }
    const pageNum = parseInt(page, 10);
    const sizeNum = parseInt(pageSize, 10);

    const totalCount = await RepairLevel.countDocuments(query);
    const repairLevels = await RepairLevel.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * sizeNum)
      .limit(sizeNum);

    res.json({
      success: true,
      data: repairLevels,
      pagination: {
        total: totalCount,
        page: pageNum,
        pageSize: sizeNum,
        totalPages: Math.ceil(totalCount / sizeNum),
      },
    });
  } catch (err) {
    console.error("查询维修登记异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：根据车牌查询最新一条维修登记详情及车主姓名
app.get("/api/repair-level-details", async (req, res) => {
  try {
    const { plate } = req.query;
    if (!plate) {
      return res.status(400).json({ success: false, message: "缺少车牌参数" });
    }
    const repairRecord = await RepairLevel.findOne({
      plate: plate.trim(),
    }).sort({ createdAt: -1 });
    if (!repairRecord) {
      return res
        .status(404)
        .json({ success: false, message: "未找到该车牌的维修登记记录" });
    }
    const user = await User.findById(repairRecord.userId);
    res.json({
      success: true,
      data: {
        plate: repairRecord.plate,
        plateColor: repairRecord.plateColor,
        energyType: repairRecord.energyType,
        createdAt: repairRecord.createdAt,
        ownerName: user ? user.name : null,
        ownerContact: repairRecord.ownerContact || null,
        enterpriseName: user ? user.enterpriseName || null : null,
        enterpriseRegNo: user ? user.enterpriseRegNo || null : null,
      },
    });
  } catch (err) {
    console.error("查询维修登记详情异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/repair-level-last-detection", async (req, res) => {
  try {
    const { plate } = req.query;
    if (!plate) {
      return res.status(400).json({ success: false, message: "缺少车牌参数" });
    }
    const repairRecord = await RepairLevel.findOne({
      plate: plate.trim(),
    })
      .sort({ createdAt: -1 })
      .select("detectionData");
    if (!repairRecord) {
      return res
        .status(404)
        .json({ success: false, message: "未找到该车牌的维修登记记录" });
    }
    const detectionDataArray = repairRecord.detectionData || [];
    const lastDetectionData =
      detectionDataArray.length > 0
        ? detectionDataArray[detectionDataArray.length - 1]
        : null;
    res.json({
      success: true,
      data: lastDetectionData,
    });
  } catch (err) {
    console.error("查询最新检测数据异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/plates", async (req, res) => {
  console.log("收到 /api/plates 请求");
  try {
    const plates = await RepairLevel.find(
      {},
      {
        plate: 1,
        plateColor: 1,
        vin: 1,
        engineNo: 1,
        model: 1,
        brand: 1,
        factoryDate: 1,
        usage: 1,
        inspectionNo: 1,
        year: 1,
        mileage: 1,
        energyType: 1,
        driveType: 1,
        maxWeight: 1,
        firstRegisterDate: 1,
        engineDisplacement: 1,
        _id: 0,
      }
    ).sort({ plate: 1 });
    res.json({ success: true, data: plates });
  } catch (err) {
    console.error("查询车牌列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

const net = require("net");

const messages = []; // 存储接收到的TCP消息

// 创建TCP服务器，监听8099端口
const tcpServer = net.createServer((socket) => {
  console.log("TCP客户端已连接");

  socket.on("data", (data) => {
    // data是Buffer，转换为十六进制字符串
    const hexString = data.toString("hex").toUpperCase();
    const timestamp = new Date().toLocaleString();
    // 以十六进制字符串形式存储和显示，避免ascii显示
    const message = `[${timestamp}] ${hexString}`;
    messages.push(message);
    console.log("Received TCP data:", message);

    if (hexString === "A060") {
      const response = Buffer.from("A25E", "hex");
      socket.write(response);
      console.log("🔁 已回复 A25E 给发来 A060 的设备");
    }
  });

  socket.on("close", () => {
    console.log("TCP客户端已断开连接");
  });

  socket.on("error", (err) => {
    console.error("TCP连接错误:", err);
  });
});

tcpServer.listen(8099, () => {
  console.log("TCP服务器已启动，监听端口 8099");
});

// 在4000端口的Express应用中添加一个路由，显示8099接收到的消息
app.get("/tcp-messages", (req, res) => {
  let html = `
  <html>
  <head>
    <title>TCP Messages received on port 8099</title>
    <meta http-equiv="refresh" content="5" />
  </head>
  <body>
    <h1>TCP Messages received on port 8099</h1>
    <ul>
  `;
  for (const msg of messages) {
    html += `<li>${msg}</li>`;
  }
  html += `
    </ul>
  </body>
  </html>
  `;
  res.send(html);
});

// 获取用户列表接口
app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find({}, "phone name role createdAt").lean();
    res.json({ success: true, data: users });
  } catch (err) {
    console.error("查询用户列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 更新用户接口
app.put("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  const { name, phone, role } = req.body;
  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "用户不存在" });
    }
    // 更新 name、phone 和 role，确保不修改 createdAt
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    await user.save();
    res.json({ success: true, message: "用户更新成功" });
  } catch (err) {
    console.error("更新用户异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 删除用户接口
app.delete("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "用户不存在" });
    }
    res.json({ success: true, message: "用户删除成功" });
  } catch (err) {
    console.error("删除用户异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

const storeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  province: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  representative: { type: String, required: true },
  registerAddress: { type: String, required: true },
  officeAddress: { type: String, required: true },
  phone: { type: String, required: true },
  latitude: { type: String },
  longitude: { type: String },
  creditCode: { type: String, required: true },
  idCard: { type: String, required: true },
  deviceSerialNumbers: [{ type: String }], // 新增设备序列号数组字段
  note: { type: String },
  createdAt: { type: Date, default: Date.now },
});
const Store = mongoose.model("Store", storeSchema);

app.post("/api/stores", async (req, res) => {
  try {
    const storeData = req.body;
    if (
      !storeData.name ||
      !storeData.type ||
      !storeData.province ||
      !storeData.city ||
      !storeData.district ||
      !storeData.representative ||
      !storeData.registerAddress ||
      !storeData.officeAddress ||
      !storeData.phone ||
      !storeData.creditCode ||
      !storeData.idCard
    ) {
      return res
        .status(400)
        .json({ success: false, message: "缺少必填门店信息" });
    }
    const existingStore = await Store.findOne({ name: storeData.name });
    if (existingStore) {
      return res
        .status(409)
        .json({ success: false, message: "门店名称已存在" });
    }
    const newStore = new Store(storeData);
    await newStore.save();
    res.json({ success: true, message: "门店添加成功" });
  } catch (err) {
    console.error("门店添加异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.put("/api/stores/:id/device-serial-numbers", async (req, res) => {
  try {
    const storeId = req.params.id;
    const { serialNumber } = req.body;
    console.log(
      `🛠️ 收到更新门店设备序列号请求，storeId=${storeId}, serialNumber=${serialNumber}`
    );

    if (!serialNumber) {
      return res
        .status(400)
        .json({ success: false, message: "缺少设备序列号" });
    }

    const store = await Store.findById(storeId);
    if (!store) {
      console.log("❌ 门店不存在");
      return res.status(404).json({ success: false, message: "门店不存在" });
    }

    if (!store.deviceSerialNumbers) {
      store.deviceSerialNumbers = [];
    }

    console.log("➡️ 当前设备序列号列表:", store.deviceSerialNumbers);

    if (!store.deviceSerialNumbers.includes(serialNumber)) {
      store.deviceSerialNumbers.push(serialNumber);
      await store.save();
      console.log("✅ 成功添加并保存：", serialNumber);
      console.log("✅ 保存成功后的门店数据：", store);
    } else {
      console.log("⚠️ 设备序列号已存在:", serialNumber);
    }

    res.json({ success: true, message: "设备序列号已添加到门店" });
  } catch (err) {
    console.error("❌ 更新门店设备序列号异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/stores", async (req, res) => {
  try {
    const { name, province, city, district } = req.query;
    let query = {};
    if (name) {
      query.name = { $regex: name, $options: "i" };
    }
    if (province) {
      query.province = province;
    }
    if (city) {
      query.city = city;
    }
    if (district) {
      query.district = district;
    }
    const stores = await Store.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: stores });
  } catch (err) {
    console.error("查询门店列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：获取所有省份列表
app.get("/api/provinces", async (req, res) => {
  try {
    const provinces = await Store.distinct("province");
    res.json({ success: true, data: provinces });
  } catch (err) {
    console.error("查询省份列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：根据省份获取市列表
app.get("/api/cities", async (req, res) => {
  try {
    const { province } = req.query;
    if (!province) {
      return res.status(400).json({ success: false, message: "缺少省份参数" });
    }
    const cities = await Store.distinct("city", { province });
    res.json({ success: true, data: cities });
  } catch (err) {
    console.error("查询市列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：根据市获取区列表
app.get("/api/districts", async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ success: false, message: "缺少市参数" });
    }
    const districts = await Store.distinct("district", { city });
    res.json({ success: true, data: districts });
  } catch (err) {
    console.error("查询区列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.delete("/api/stores/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const store = await Store.findByIdAndDelete(id);
    if (!store) {
      return res.status(404).json({ success: false, message: "门店不存在" });
    }
    res.json({ success: true, message: "门店删除成功" });
  } catch (err) {
    console.error("删除门店异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

const deviceSchema = new mongoose.Schema({
  type: { type: String, required: true },
  id: { type: String, required: true, unique: true },
  name: String,
  brand: String,
  channelCount: { type: Number, required: true },
  portName: { type: String, required: true },
  time: String,
  createdAt: { type: Date, default: Date.now },
});
const Device = mongoose.model("Device", deviceSchema);

const crypto = require("crypto");

// devices.js 中的 POST 接口
app.post("/api/devices", async (req, res) => {
  try {
    const { id, type, name, brand, channelCount, portName } = req.body;

    // ✅ 检查设备是否已存在
    const existingDevice = await Device.findOne({ id });
    if (existingDevice) {
      console.log("⚠️ 设备已存在，跳过创建:", id);
      return res.status(200).json({ success: true, message: "设备已存在" });
    }

    // ✅ 创建新设备
    const newDevice = new Device({
      id,
      type,
      name,
      brand,
      channelCount,
      portName,
    });

    await newDevice.save();
    res.status(201).json({ success: true, message: "设备创建成功" });
  } catch (err) {
    console.error("❌ 创建设备异常:", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：生成唯一16位设备号
app.get("/api/generate-device-id", async (req, res) => {
  try {
    const generateRandomId = () => {
      return crypto.randomBytes(8).toString("hex").toUpperCase(); // 16位16进制字符串
    };

    let newId;
    let exists = true;
    while (exists) {
      newId = generateRandomId();
      const existing = await Device.findOne({ id: newId });
      if (!existing) {
        exists = false;
      }
    }
    res.json({ success: true, deviceId: newId });
  } catch (err) {
    console.error("生成设备号异常：", err);
    res.status(500).json({ success: false, message: "生成设备号失败" });
  }
});

app.get("/api/devices", async (req, res) => {
  try {
    const devices = await Device.find().sort({ createdAt: -1 });
    res.json({ success: true, data: devices });
  } catch (err) {
    console.error("查询设备列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/serialports", async (req, res) => {
  try {
    const ports = await autoDetect().list();
    res.json({ success: true, data: ports });
  } catch (err) {
    console.error("获取串口列表失败:", err);
    console.error(err.stack);
    res.status(500).json({ success: false, message: "获取串口列表失败" });
  }
});

let openedPort = null;

app.post("/api/open-serialport", (req, res) => {
  const { path, baudRate } = req.body;
  if (!path) {
    return res.status(400).json({ success: false, message: "缺少串口路径" });
  }
  const rate = baudRate || 9600;

  if (openedPort && openedPort.isOpen) {
    openedPort.close((err) => {
      if (err) {
        console.error("关闭串口失败:", err);
      }
    });
  }

  openedPort = new SerialPort(path, { baudRate: rate }, (err) => {
    if (err) {
      console.error("打开串口失败:", err.message);
      return res
        .status(500)
        .json({ success: false, message: "打开串口失败: " + err.message });
    }
    const parser = openedPort.pipe(new Readline({ delimiter: "\r\n" }));
    parser.on("data", (data) => {
      console.log("串口接收数据:", data);
      // 这里可以根据需求处理接收到的数据
    });
    res.json({ success: true, message: "串口已打开" });
  });
});

const aiChatDiagnosisPdfSchema = new mongoose.Schema({
  userId: {
    type: String, // 改为 String 而不是 mongoose.Schema.Types.ObjectId
    required: true,
  },
  pdfContent: { type: Buffer, required: true }, // 存储PDF内容，改为二进制Buffer
  plate: { type: String },
  energyType: { type: String }, // 新增燃油类型字段
  filename: { type: String },
  createdAt: { type: Date, default: Date.now },
});
const AiChatDiagnosisPdf = mongoose.model(
  "AiChatDiagnosisPdf",
  aiChatDiagnosisPdfSchema
);

app.post("/api/ai-chat-diagnosis-pdf", async (req, res) => {
  try {
    const { userId, pdfContent, plate, createdAt } = req.body;
    if (!pdfContent) {
      return res.status(400).json({ success: false, message: "缺少PDF内容" });
    }
    // 将Base64字符串转换为Buffer
    const pdfBuffer = Buffer.from(pdfContent, "base64");

    // 生成保存 PDF 的文件夹路径
    const pdfDir = "../public/generated-pdfs";
    // 确保文件夹存在
    await fs.mkdir(pdfDir, { recursive: true });

    // 生成文件名，包含车牌和当前日期（中文格式）
    const dateObj = new Date();
    const dateStr = `${dateObj.getFullYear()}年${
      dateObj.getMonth() + 1
    }月${dateObj.getDate()}日`;
    const safePlate = plate ? plate.replace(/[^a-zA-Z0-9]/g, "_") : "未知车牌";
    const filename = `诊断报告_${safePlate}_${dateStr}.pdf`;
    const pdfPath = `${pdfDir}/${filename}`;

    // 将 PDF Buffer 写入文件
    await fs.writeFile(pdfPath, pdfBuffer);

    // 查询对应车牌的燃油类型
    let energyType = "";
    if (plate) {
      const repairRecord = await RepairLevel.findOne({
        plate: plate.trim(),
      }).sort({ createdAt: -1 });
      if (repairRecord && repairRecord.energyType) {
        energyType = repairRecord.energyType;
      }
    }

    // 保存到 MongoDB
    const newRecord = new AiChatDiagnosisPdf({
      userId,
      pdfContent: pdfBuffer,
      plate,
      energyType,
      filename,
      createdAt: createdAt ? new Date(createdAt) : new Date(),
    });
    await newRecord.save();

    // 返回保存成功和文件路径
    res.json({ success: true, message: "PDF内容保存成功", pdfPath });
  } catch (err) {
    console.error("保存PDF内容异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/ai-chat-diagnosis-pdfs", async (req, res) => {
  try {
    const pdfs = await AiChatDiagnosisPdf.find(
      {},
      "userId plate filename createdAt"
    ).sort({ createdAt: -1 });
    res.json({ success: true, data: pdfs });
  } catch (err) {
    console.error("查询 AI 诊断 PDF 列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/ai-chat-diagnosis-pdfs-with-location", async (req, res) => {
  try {
    // 查询所有AI诊断PDF记录
    const pdfs = await AiChatDiagnosisPdf.find(
      {},
      "userId plate energyType filename createdAt"
    ).sort({ createdAt: -1 });

    // 获取所有车牌号
    const plates = pdfs.map((pdf) => pdf.plate).filter(Boolean);

    // 查询对应的车辆维修登记，获取车辆所在地和燃油类型字段
    const repairLevels = await RepairLevel.find(
      { plate: { $in: plates } },
      "plate province city district energyType"
    );

    // 构建车牌到车辆所在地和燃油类型的映射
    const plateInfoMap = {};
    repairLevels.forEach((item) => {
      plateInfoMap[item.plate] = {
        province: item.province || "",
        city: item.city || "",
        district: item.district || "",
        energyType: item.energyType || "",
      };
    });

    // 合并车辆所在地和燃油类型到pdf数据，优先使用pdfs中的energyType
    const dataWithLocation = pdfs.map((pdf) => {
      const info = plateInfoMap[pdf.plate] || {
        province: "",
        city: "",
        district: "",
        energyType: "",
      };
      return {
        ...pdf.toObject(),
        province: info.province,
        city: info.city,
        district: info.district,
        energyType: pdf.energyType || info.energyType,
      };
    });

    res.json({ success: true, data: dataWithLocation });
  } catch (err) {
    console.error("查询带车辆所在地和燃油类型的 AI 诊断 PDF 列表异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 新增接口：发送 TCP 命令 "A15F" 到 8099 端口设备
app.post("/api/send-tcp-command", (req, res) => {
  const commandHex = "A15F";
  const commandBuffer = Buffer.from(commandHex, "hex");

  // 连接到本地 TCP 服务器 8099 端口，发送命令
  const client = new net.Socket();
  client.connect(8099, "127.0.0.1", () => {
    console.log("连接到 TCP 服务器，发送命令:", commandHex);
    client.write(commandBuffer);
    console.log('已发送命令 "A15F"');
  });

  client.on("data", (data) => {
    console.log("收到 TCP 服务器响应:", data.toString("hex").toUpperCase());
    client.destroy(); // 关闭连接
    res.json({ success: true, message: "命令发送成功" });
  });

  client.on("error", (err) => {
    console.error("TCP 连接错误:", err);
    res.status(500).json({ success: false, message: "TCP 连接错误" });
  });

  client.on("close", () => {
    console.log("TCP 连接关闭");
  });
});

// 新增接口：发送 TCP 命令 "A0015F" 到 8099 端口设备
app.post("/api/send-tcp-command-next", (req, res) => {
  const commandHex = "A0015F";
  const commandBuffer = Buffer.from(commandHex, "hex");

  const client = new net.Socket();
  client.connect(8099, "127.0.0.1", () => {
    console.log("连接到 TCP 服务器，发送命令:", commandHex);
    client.write(commandBuffer);
    console.log('已发送命令 "A0015F"');
  });

  client.on("data", (data) => {
    console.log("收到 TCP 服务器响应:", data.toString("hex").toUpperCase());
    client.destroy();
    res.json({ success: true, message: "命令发送成功" });
  });

  client.on("error", (err) => {
    console.error("TCP 连接错误:", err);
    res.status(500).json({ success: false, message: "TCP 连接错误" });
  });

  client.on("close", () => {
    console.log("TCP 连接关闭");
  });
});

app.delete("/api/repair-levels/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const repairLevel = await RepairLevel.findByIdAndDelete(id);
    if (!repairLevel) {
      return res
        .status(404)
        .json({ success: false, message: "维修登记不存在" });
    }
    res.json({ success: true, message: "维修登记删除成功" });
  } catch (err) {
    console.error("删除维修登记异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

let latestAiDiagnosisResultCache = ""; // 缓存最新AI诊断结果

// 提供最新AI诊断结果的HTTP接口，供前端轮询
app.get("/api/latest-ai-diagnosis", (req, res) => {
  if (latestAiDiagnosisResultCache) {
    res.json({ aiDiagnosis: latestAiDiagnosisResultCache });
  } else {
    res.json({ aiDiagnosis: null });
  }
});

// 监听WebSocket消息，更新最新AI诊断结果缓存
wss.on("connection", (ws, request) => {
  clients.add(ws);
  console.log("WebSocket客户端已连接，当前连接数:", clients.size);

  ws.on("message", (message) => {
    try {
      const msgObj = JSON.parse(message);
      if (msgObj.type === "aiDiagnosis" && msgObj.data) {
        latestAiDiagnosisResultCache = msgObj.data;
      }
    } catch (err) {
      console.error("解析WebSocket消息失败:", err);
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
    console.log("WebSocket客户端已断开，当前连接数:", clients.size);
  });

  ws.on("error", (error) => {
    console.error("WebSocket错误:", error);
  });
});

app.post("/api/diesel-smoke-diagnosis", async (req, res) => {
  try {
    const { a9Values, detectionResult } = req.body;
    const summary = `
      这是汽车尾气排放检测中的烟度检测项目，测量了三次烟度值，单位为光吸收系数（m⁻¹）。
      请根据以下烟度检测数据，对检测结果进行评价和分析：

      第一次取值：${
        a9Values[0] !== null ? a9Values[0] + " 光吸收系数（m⁻¹）" : "_"
      }
      第二次取值：${
        a9Values[1] !== null ? a9Values[1] + " 光吸收系数（m⁻¹）" : "_"
      }
      第三次取值：${
        a9Values[2] !== null ? a9Values[2] + " 光吸收系数（m⁻¹）" : "_"
      }

      请给出专业、友好的诊断说明。
    `.trim();

    console.log("接收到的烟度检测数据整理：\n", summary);

    // 调用DeepSeek AI获取诊断说明
    const deepSeekReply = await askDeepSeek(summary);

    console.log("DeepSeek AI回复：\n", deepSeekReply);

    res.json({ success: true, diagnosis: deepSeekReply });
  } catch (error) {
    console.error("烟度检测诊断异常：", error);
    res.status(500).json({ success: false, message: "诊断失败" });
  }
});

server.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
