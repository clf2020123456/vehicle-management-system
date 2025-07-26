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
    <div className="min-h-screen flex">
      {/* 登陆框和图片容器 - 直接铺满整个屏幕 */}
      <div className="flex w-full h-screen"
        style={{
          background: `
            linear-gradient(135deg,
              rgba(20, 25, 35, 0.95) 0%,
              rgba(35, 40, 55, 0.9) 25%,
              rgba(45, 50, 65, 0.85) 50%,
              rgba(35, 40, 55, 0.9) 75%,
              rgba(20, 25, 35, 0.95) 100%)
          `
        }}
      >
        {/* 左边图片div，占1/2 */}
        <div className="w-1/2 relative overflow-hidden">
          <img
            src={require("./assets/background.png")}
            alt="background"
            className="w-full h-full object-cover"
          />
          {/* 图片上的科技感覆盖层 */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)
              `
            }}
          />
        </div>

        {/* 右边登陆框，占1/2 */}
        <div className="w-1/2 px-12 py-4 flex flex-col justify-center relative min-h-screen">
          {/* 标题区域 - 增大突出重点 */}
          <div
            className="mb-12 text-center p-10 rounded-2xl relative overflow-hidden"
            style={{
              background: `
                linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.6) 50%, rgba(15, 23, 42, 0.8) 100%)
              `,
              boxShadow: `
                0 25px 50px rgba(0, 0, 0, 0.4),
                inset 0 1px 0 rgba(255, 255, 255, 0.1),
                0 0 0 1px rgba(59, 130, 246, 0.3),
                0 0 40px rgba(59, 130, 246, 0.15)
              `,
              backdropFilter: 'blur(25px)',
              border: '1px solid rgba(59, 130, 246, 0.2)'
            }}
          >
            {/* 标题发光效果 */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.2), transparent)',
                animation: 'shimmer 4s infinite'
              }}
            />

            <div
              className="text-3xl font-bold relative z-10 text-center mb-4"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #3b82f6 25%, #8b5cf6 50%, #ec4899 75%, #ffffff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                backgroundSize: '200% 200%',
                animation: 'gradientShift 3s ease-in-out infinite',
                textShadow: '0 0 30px rgba(59, 130, 246, 0.8), 0 0 60px rgba(59, 130, 246, 0.4)',
                letterSpacing: '1px'
              }}
            >
              尾气精灵AI智能诊断系统
            </div>
            <p className="text-blue-200 text-lg opacity-90 mb-2 relative z-10">
              Exhaust Genie AI intelligent diagnosis system
            </p>
            <p className="text-blue-300 text-sm opacity-75 relative z-10">
              智能化车辆管理 • 精准诊断分析 • 高效决策支持
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            {/* 手机号输入框 */}
            <div
              className="flex items-center rounded-2xl py-5 px-6 mb-8 transition-all duration-300 relative overflow-hidden group"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(30, 35, 45, 0.9) 0%,
                    rgba(45, 50, 65, 0.85) 25%,
                    rgba(55, 60, 75, 0.8) 50%,
                    rgba(45, 50, 65, 0.85) 75%,
                    rgba(30, 35, 45, 0.9) 100%)
                `,
                border: '1px solid rgba(59, 130, 246, 0.3)',
                boxShadow: `
                  0 15px 35px rgba(0, 0, 0, 0.5),
                  inset 0 2px 0 rgba(255, 255, 255, 0.03),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 0 1px rgba(100, 116, 139, 0.25)
                `,
                backdropFilter: 'blur(20px)'
              }}
            >


              <span className="px-3 text-blue-400">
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
                className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none text-lg"
                style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
              />
            </div>

            {/* 密码输入框 */}
            <div
              className="relative flex items-center rounded-2xl py-5 px-6 mb-10 transition-all duration-300 overflow-hidden group"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(30, 35, 45, 0.9) 0%,
                    rgba(45, 50, 65, 0.85) 25%,
                    rgba(55, 60, 75, 0.8) 50%,
                    rgba(45, 50, 65, 0.85) 75%,
                    rgba(30, 35, 45, 0.9) 100%)
                `,
                border: '1px solid rgba(59, 130, 246, 0.3)',
                boxShadow: `
                  0 15px 35px rgba(0, 0, 0, 0.5),
                  inset 0 2px 0 rgba(255, 255, 255, 0.03),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 0 1px rgba(100, 116, 139, 0.25)
                `,
                backdropFilter: 'blur(20px)'
              }}
            >


              <span className="px-3 text-blue-400">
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
                className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none text-lg"
                style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-300 transition-colors duration-200"
                tabIndex={-1}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>

            {/* 提示信息 */}
            {errorMsg && (
              <div
                className="text-center mb-4 p-2 rounded-xl text-sm"
                style={{
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(185, 28, 28, 0.3) 100%)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
                  boxShadow: '0 8px 25px rgba(239, 68, 68, 0.2)'
                }}
              >
                {errorMsg}
              </div>
            )}
            {loginSuccess && (
              <div
                className="text-center mb-4 p-2 rounded-xl text-sm"
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(21, 128, 61, 0.3) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  color: '#86efac',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
                  boxShadow: '0 8px 25px rgba(34, 197, 94, 0.2)'
                }}
              >
                登录成功，正在跳转...
              </div>
            )}

            {/* 登录按钮 */}
            <button
              onClick={handleLogin}
              className="w-full py-5 rounded-2xl font-bold text-lg mb-8 transition-all duration-400 relative overflow-hidden group"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(59, 130, 246, 0.95) 0%,
                    rgba(37, 99, 235, 1) 25%,
                    rgba(29, 78, 216, 1) 50%,
                    rgba(37, 99, 235, 1) 75%,
                    rgba(59, 130, 246, 0.95) 100%)
                `,
                color: 'white',
                boxShadow: `
                  0 15px 40px rgba(59, 130, 246, 0.5),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 50px rgba(59, 130, 246, 0.3)
                `,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)',
                letterSpacing: '1px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px) scale(1.02)';
                e.target.style.boxShadow = `
                  0 20px 50px rgba(59, 130, 246, 0.6),
                  0 0 60px rgba(59, 130, 246, 0.4),
                  0 0 0 1px rgba(59, 130, 246, 0.5)
                `;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = `
                  0 15px 40px rgba(59, 130, 246, 0.5),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 50px rgba(59, 130, 246, 0.3)
                `;
              }}
            >
              登录
            </button>

            {/* 个人注册按钮 */}
            <button
              onClick={() => navigate("/register")}
              className="w-full py-4 rounded-2xl font-semibold text-base mb-6 transition-all duration-400 relative overflow-hidden"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(59, 130, 246, 0.95) 0%,
                    rgba(37, 99, 235, 1) 25%,
                    rgba(29, 78, 216, 1) 50%,
                    rgba(37, 99, 235, 1) 75%,
                    rgba(59, 130, 246, 0.95) 100%)
                `,
                color: 'white',
                boxShadow: `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)',
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px) scale(1.01)';
                e.target.style.boxShadow = `
                  0 15px 35px rgba(59, 130, 246, 0.5),
                  0 0 50px rgba(59, 130, 246, 0.4),
                  0 0 0 1px rgba(59, 130, 246, 0.5)
                `;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `;
              }}
            >
              个人注册
            </button>

            {/* 企业注册按钮 */}
            <button
              onClick={() => navigate("/enterprise-register")}
              className="w-full py-4 rounded-2xl font-semibold text-base mb-6 transition-all duration-400 relative overflow-hidden"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(59, 130, 246, 0.95) 0%,
                    rgba(37, 99, 235, 1) 25%,
                    rgba(29, 78, 216, 1) 50%,
                    rgba(37, 99, 235, 1) 75%,
                    rgba(59, 130, 246, 0.95) 100%)
                `,
                color: 'white',
                boxShadow: `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)',
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px) scale(1.01)';
                e.target.style.boxShadow = `
                  0 15px 35px rgba(59, 130, 246, 0.5),
                  0 0 50px rgba(59, 130, 246, 0.4),
                  0 0 0 1px rgba(59, 130, 246, 0.5)
                `;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `;
              }}
            >
              企业注册
            </button>

            {/* 忘记密码按钮 */}
            <button
              onClick={() => navigate("/forgot-password")}
              className="w-full py-4 rounded-2xl font-semibold text-base transition-all duration-400 relative overflow-hidden"
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(59, 130, 246, 0.95) 0%,
                    rgba(37, 99, 235, 1) 25%,
                    rgba(29, 78, 216, 1) 50%,
                    rgba(37, 99, 235, 1) 75%,
                    rgba(59, 130, 246, 0.95) 100%)
                `,
                color: 'white',
                boxShadow: `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)',
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px) scale(1.01)';
                e.target.style.boxShadow = `
                  0 15px 35px rgba(59, 130, 246, 0.5),
                  0 0 50px rgba(59, 130, 246, 0.4),
                  0 0 0 1px rgba(59, 130, 246, 0.5)
                `;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = `
                  0 12px 30px rgba(59, 130, 246, 0.4),
                  0 0 0 2px rgba(100, 116, 139, 0.4),
                  inset 0 2px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                  0 0 40px rgba(59, 130, 246, 0.3)
                `;
              }}
            >
              忘记密码
            </button>
          </div>
        </div>
      </div>

      {/* 添加CSS动画样式 */}
      <style jsx>{`
        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
