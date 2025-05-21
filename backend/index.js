const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// 模拟用户数据
let users = [
  // 示例：{ phone: "13800000000", name: "张三", password: "abc12345" }
];

// 注册接口
app.post("/api/register", (req, res) => {
  const { phone, name, password } = req.body;
  if (!phone || !name || !password) {
    return res.status(400).json({ success: false, message: "参数不完整" });
  }
  if (users.find((u) => u.phone === phone)) {
    return res.status(409).json({ success: false, message: "手机号已注册" });
  }
  users.push({ phone, name, password });
  res.json({ success: true, message: "注册成功" });
});

// 登录接口
app.post("/api/login", (req, res) => {
  const { phone, password } = req.body;
  const user = users.find((u) => u.phone === phone && u.password === password);
  if (user) {
    res.json({ success: true, message: "登录成功", name: user.name });
  } else {
    res.status(401).json({ success: false, message: "手机号或密码错误" });
  }
});

// 重置密码接口
app.post("/api/reset-password", (req, res) => {
  const { phone, name, password } = req.body;
  const user = users.find((u) => u.phone === phone && u.name === name);
  if (!user) {
    return res
      .status(404)
      .json({ success: false, message: "用户不存在或信息不匹配" });
  }
  user.password = password;
  res.json({ success: true, message: "密码重置成功" });
});

app.listen(PORT, () => {
  console.log(`Backend server started on port ${PORT}`);
});
