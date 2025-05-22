const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

// 引入阿里云短信 SDK
const SMSClient = require("@alicloud/dysmsapi20170525").default;
const OpenApi = require("@alicloud/openapi-client");
const Util = require("@alicloud/tea-util");

// 简单内存存储验证码（生产环境建议用 Redis）
const smsCodeStore = new Map();

// 阿里云短信配置
const accessKeyId = "LTAI5tGKKr2FDoD1g4qPFHuY";
const accessKeySecret = "whudvpRfKJuItwA5mfx9Cxauu4tQ6s";
const signName = "验证码短信";
const templateCode = "SMS_318995079"; // 自定义模板代码，示例

// 初始化阿里云短信客户端
function createClient() {
  let config = new OpenApi.Config({
    accessKeyId: accessKeyId,
    accessKeySecret: accessKeySecret,
  });
  config.endpoint = "dysmsapi.aliyuncs.com";
  return new SMSClient(config);
}
const client = createClient();

async function sendSms(phone, code) {
  let request = new SMSClient.SendSmsRequest({
    phoneNumbers: phone,
    signName: signName,
    templateCode: templateCode,
    templateParam: JSON.stringify({ code: code, product: "行泰汽车" }),
  });
  let runtime = new Util.RuntimeOptions({});
  return await client.sendSmsWithOptions(request, runtime);
}
const app = express();
const PORT = 4000;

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
});
const User = mongoose.model("User", userSchema);

app.use(cors());
app.use(bodyParser.json());

// 发送短信验证码接口
app.post("/api/send-sms-code", async (req, res) => {
  const { phone } = req.body;
  // 简单手机号校验
  const phonePattern = /^1[3-9]\d{9}$/;
  if (!phone || !phonePattern.test(phone)) {
    return res
      .status(400)
      .json({ success: false, message: "手机号格式不正确" });
  }
  // 生成6位验证码
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  // 存储验证码，5分钟有效
  smsCodeStore.set(phone, { code, expires: Date.now() + 5 * 60 * 1000 });

  // 调用阿里云短信发送接口
  try {
    const result = await sendSms(phone, code);
    if (result.body.Code === "OK") {
      res.json({ success: true, message: "验证码已发送" });
    } else {
      res.status(500).json({
        success: false,
        message: "短信发送失败",
        detail: result.body.Message,
      });
    }
  } catch (error) {
    console.error("短信发送异常:", error);
    res.status(500).json({ success: false, message: "短信发送异常" });
  }
});

/**
 * 注册接口，增加验证码校验
 * 前端需传递 phone, name, password, code
 */
app.post("/api/register", async (req, res) => {
  const { phone, name, password, code } = req.body;
  if (!phone || !name || !password || !code) {
    return res.status(400).json({ success: false, message: "参数不完整" });
  }
  // 校验验证码
  const record = smsCodeStore.get(phone);
  if (!record || record.code !== code || record.expires < Date.now()) {
    return res
      .status(400)
      .json({ success: false, message: "验证码错误或已过期" });
  }
  try {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "手机号已注册" });
    }
    const newUser = new User({ phone, name, password });
    await newUser.save();
    // 注册成功后删除验证码
    smsCodeStore.delete(phone);
    res.json({ success: true, message: "注册成功" });
  } catch (err) {
    res.status(500).json({ success: false, message: "服务器错误" });
  }
});

// 登录接口
app.post("/api/login", async (req, res) => {
  const { phone, password } = req.body;
  try {
    const user = await User.findOne({ phone, password });
    if (user) {
      res.json({ success: true, message: "登录成功", name: user.name });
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

app.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
