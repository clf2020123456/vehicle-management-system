const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

const { autoDetect } = require("@serialport/bindings-cpp");
const SerialPort = require("serialport");
const Readline = require("@serialport/parser-readline");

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

const app = express();
const PORT = 4000;

const allowedOriginsEnv =
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:3000,https://www.motortestai.com,https://www.motortestai.com:3000";
const allowedOrigins = allowedOriginsEnv
  .split(",")
  .map((origin) => origin.trim());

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

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`请求路径: ${req.path}`);
  next();
});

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

// 定义用户模型
const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, default: "user" }, // 新增角色字段，默认普通用户，改为vip
  createdAt: { type: Date, default: Date.now }, // 新增注册时间字段，默认当前时间
});
const User = mongoose.model("User", userSchema);

// 定义维修登记模型
const repairLevelSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  syncIM: { type: Boolean, default: false },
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

// 注册接口
app.post("/api/register", async (req, res) => {
  const { phone, name, password, code } = req.body;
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
    const newUser = new User({ phone, name, password });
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
    const { plate } = req.query;
    let query = {};
    if (plate) {
      const normalized = plate.trim();
      query.plate = { $regex: `^${normalized}$`, $options: "i" }; // 宽松匹配
    }
    const repairLevels = await RepairLevel.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: repairLevels });
  } catch (err) {
    console.error("查询维修登记异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

app.get("/api/plates", async (req, res) => {
  console.log("收到 /api/plates 请求");
  try {
    const plates = await RepairLevel.aggregate([
      {
        $group: {
          _id: { plate: "$plate", plateColor: "$plateColor" },
        },
      },
      {
        $project: {
          _id: 0,
          plate: "$_id.plate",
          plateColor: "$_id.plateColor",
        },
      },
      {
        $sort: { plate: 1 },
      },
    ]);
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
  time: String,
  createdAt: { type: Date, default: Date.now },
});
const Device = mongoose.model("Device", deviceSchema);

app.post("/api/devices", async (req, res) => {
  try {
    const deviceData = req.body;
    if (!deviceData.type || !deviceData.id || !deviceData.channelCount) {
      return res
        .status(400)
        .json({ success: false, message: "缺少必填设备信息" });
    }
    // channelCount 前端传的是字符串，转换为数字
    deviceData.channelCount = Number(deviceData.channelCount);
    const existingDevice = await Device.findOne({ id: deviceData.id });
    if (existingDevice) {
      return res.status(409).json({ success: false, message: "设备号已存在" });
    }
    const newDevice = new Device(deviceData);
    await newDevice.save();
    res.json({ success: true, message: "设备添加成功" });
  } catch (err) {
    console.error("设备添加异常：", err);
    res.status(500).json({ success: false, message: "服务器错误" });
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

app.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
