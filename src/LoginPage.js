import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPhone,
  faLock,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import apiBase from "./env/apiBase";

const LoginPage = () => {
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    // 手机号格式校验
    const phonePattern = /^1[3-9]\d{9}$/;
    if (!phonePattern.test(phone)) {
      setErrorMsg("输入的手机号格式不正确");
      setLoginSuccess(false);
      return;
    }
    // 密码强度校验：长度至少8位，包含字母和数字
    const pwdPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!pwdPattern.test(password)) {
      setErrorMsg("密码需至少8位，且包含字母和数字");
      setLoginSuccess(false);
      return;
    }
    // 调用登录API
    try {
      const res = await apiBase.post("/api/login", { phone, password });
      if (res.data.success) {
        setLoginSuccess(true);
        setErrorMsg("");
        localStorage.setItem("token", res.data.token); // 保存后端返回的 token
        localStorage.setItem("role", res.data.role); // 保存用户角色
        localStorage.setItem("loginUser", phone); // 保存登录手机号，供其他页面使用
        localStorage.setItem("loginTime", Date.now().toString()); // 保存登录时间戳
        setTimeout(() => {
          if (res.data.role === "user") {
            navigate("/user-home/user-tab");
          } else if (res.data.role === "enterprise_user") {
            navigate("/user-home/enterprise-tab");
          } else if (res.data.role === "vip") {
            navigate("/user-home/enterprise-tab");
          }
        }, 1000);
      } else {
        setErrorMsg(res.data.message || "手机号或密码错误");
        setLoginSuccess(false);
      }
    } catch (err) {
      setErrorMsg("网络错误，请稍后重试");
      setLoginSuccess(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#080532] text-white">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full"></div>

      {/* 登陆框和图片容器 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex w-[840px] max-w-full h-[600px] bg-[#0a0a3a] rounded-2xl shadow-lg overflow-hidden">
        {/* 左边图片div，占1/2 */}
        <div className="w-1/2">
          <img
            src={require("./assets/background.png")}
            alt="background"
            className="w-full h-full object-cover"
          />
        </div>
        {/* 右边登陆框，占1/2 */}
        <div className="w-1/2 p-10 overflow-auto">
          <div className="mb-4 text-center text-lg font-semibold text-white">
            尾气精灵AI智能诊断系统
          </div>
          <div>
            <h2 className="text-center text-3xl font-bold text-white mb-8">
              登录
            </h2>

            {/* 手机号 */}
            <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4 focus-within:ring-2 focus-within:ring-blue-400">
              <span className="px-2 text-white">
                <FontAwesomeIcon icon={faPhone} className="w-5 h-5" />
              </span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLogin();
                  }
                }}
                placeholder="请输入手机号"
                className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              />
            </div>

            {/* 密码 */}
            <div className="relative flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-6 focus-within:ring-2 focus-within:ring-blue-400">
              <span className="px-2 text-white">
                <FontAwesomeIcon icon={faLock} className="w-5 h-5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLogin();
                  }
                }}
                placeholder="请输入密码"
                className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white"
                tabIndex={-1}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>

            {/* 提示信息 */}
            {errorMsg && (
              <div className="text-red-400 text-sm mb-4 text-center">
                {errorMsg}
              </div>
            )}
            {loginSuccess && (
              <div className="text-green-400 text-sm mb-4 text-center">
                登录成功，正在跳转...
              </div>
            )}

            {/* 登录按钮 */}
            <button
              onClick={handleLogin}
              className="w-full bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white font-semibold py-3 rounded-xl shadow-lg hover:brightness-110 transition duration-300"
            >
              登录
            </button>

            {/* 个人注册按钮 */}
            <button
              onClick={() => navigate("/register")}
              className="w-full bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white py-3 rounded-xl mt-4 hover:brightness-110 transition-all duration-300"
            >
              个人注册
            </button>

            {/* 企业注册按钮 */}
            <button
              onClick={() => navigate("/enterprise-register")}
              className="w-full bg-gradient-to-br from-[#68D391] to-[#38A169] text-white py-3 rounded-xl mt-4 hover:brightness-110 transition-all duration-300"
            >
              企业注册
            </button>

            {/* 忘记密码按钮 */}
            <button
              onClick={() => navigate("/forgot-password")}
              className="w-full bg-gradient-to-br from-[#63B3ED] to-[#3182CE] text-white py-3 rounded-xl mt-4 hover:brightness-110 transition-all duration-300"
            >
              忘记密码
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
