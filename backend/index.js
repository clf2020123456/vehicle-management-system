const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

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

// 注册接口
app.post("/api/register", async (req, res) => {
  const { phone, name, password } = req.body;
  if (!phone || !name || !password) {
    return res.status(400).json({ success: false, message: "参数不完整" });
  }
  try {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "手机号已注册" });
    }
    const newUser = new User({ phone, name, password });
    await newUser.save();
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
