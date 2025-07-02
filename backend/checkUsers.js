const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/vehicle-management", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on("error", (err) => {
  // console.error("MongoDB 连接错误:", err);
});
db.once("open", async () => {
  console.log("已连接到 MongoDB 数据库");

  const userSchema = new mongoose.Schema({
    phone: String,
    name: String,
    password: String,
  });
  const User = mongoose.model("User", userSchema);

  try {
    const users = await User.find({});
    console.log("用户列表:", users);
  } catch (err) {
    // console.error("查询用户出错:", err);
  } finally {
    mongoose.connection.close();
  }
});
