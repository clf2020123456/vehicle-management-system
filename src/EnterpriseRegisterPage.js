import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faPhone,
  faKey,
  faEye,
  faEyeSlash,
  faBuilding,
  faIdCard,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import apiBase from "./env/apiBase";

const EnterpriseRegisterPage = () => {
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [enterpriseName, setEnterpriseName] = useState("");
  const [enterpriseRegNo, setEnterpriseRegNo] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const navigate = useNavigate();

  // 发送验证码
  const handleSendCode = async () => {
    if (sending || countdown > 0) return;
    const phonePattern = /^1[3-9]\d{9}$/;
    if (!phone) {
      setErrorMsg("请先输入联系人手机号");
      return;
    }
    if (!phonePattern.test(phone)) {
      setErrorMsg("输入的手机号格式不正确");
      return;
    }
    setErrorMsg("");
    setSending(true);
    try {
      const res = await apiBase.post("/api/send-sms-code", { phone });
      if (res.data.success) {
        setErrorMsg("验证码已发送，请注意查收");
        setCountdown(60);
        // 倒计时
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setErrorMsg(res.data.message || "验证码发送失败");
      }
    } catch (err) {
      setErrorMsg("网络错误，验证码发送失败");
    }
    setSending(false);
  };

  const handleRegister = async () => {
    // 手机号格式校验
    const phonePattern = /^1[3-9]\d{9}$/;
    if (
      !phone ||
      !enterpriseName ||
      !password ||
      !confirmPassword ||
      !name ||
      !enterpriseRegNo
    ) {
      setErrorMsg("请填写所有字段");
      setRegisterSuccess(false);
      return;
    }
    if (!phonePattern.test(phone)) {
      setErrorMsg("输入的手机号格式不正确");
      setRegisterSuccess(false);
      return;
    }
    // 密码强度校验：长度至少8位，包含字母和数字
    const pwdPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!pwdPattern.test(password)) {
      setErrorMsg("密码需至少8位，且包含字母和数字");
      setRegisterSuccess(false);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("两次输入的密码不一致");
      setRegisterSuccess(false);
      return;
    }

    // 调用注册API，不带验证码
    try {
      const res = await apiBase.post("/api/register", {
        phone,
        enterpriseName,
        password,
        code: verificationCode,
        name,
        enterpriseRegNo,
      });
      if (res.data.success) {
        setRegisterSuccess(true);
        setErrorMsg("");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setRegisterSuccess(false);
        if (res.data.message === "手机号已注册") {
          setErrorMsg("该手机号已被注册，请直接登录或使用其他手机号");
        } else {
          setErrorMsg(res.data.message || "注册失败");
        }
      }
    } catch (err) {
      setRegisterSuccess(false);
      if (
        err.response &&
        err.response.data &&
        err.response.data.message === "手机号已注册"
      ) {
        setErrorMsg("该手机号已被注册，请直接登录或使用其他手机号");
      } else {
        setErrorMsg("网络错误，请稍后重试");
      }
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background: `
          radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(236, 72, 153, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, rgba(139, 92, 246, 0.1) 0%, transparent 50%),
          linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 30%, #16213e 70%, #0f172a 100%)
        `
      }}
    >
      {/* 背景网格效果 */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 98px,
              rgba(59, 130, 246, 0.03) 100px
            ),
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 98px,
              rgba(59, 130, 246, 0.03) 100px
            )
          `
        }}
      />

      {/* 动态背景粒子效果 */}
      <div
        className="fixed inset-0 pointer-events-none z-0 animate-pulse"
        style={{
          background: `
            radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 30%),
            radial-gradient(circle at 90% 80%, rgba(236, 72, 153, 0.1) 0%, transparent 30%),
            radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.05) 0%, transparent 40%)
          `,
          animation: 'backgroundPulse 8s ease-in-out infinite'
        }}
      />

      {/* 注册框 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
        {/* 标题区域 */}
        <div
          className="mb-6 text-center p-4 rounded-2xl relative overflow-hidden"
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
            className="text-xl font-bold relative z-10 text-center"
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
        </div>

        <div
          className="rounded-3xl p-6 w-[420px] max-w-[95vw]"
          style={{
            background: `
              linear-gradient(135deg,
                rgba(20, 25, 35, 0.95) 0%,
                rgba(35, 40, 55, 0.9) 25%,
                rgba(45, 50, 65, 0.85) 50%,
                rgba(35, 40, 55, 0.9) 75%,
                rgba(20, 25, 35, 0.95) 100%)
            `,
            boxShadow: `
              0 40px 80px rgba(0, 0, 0, 0.8),
              inset 0 2px 0 rgba(255, 255, 255, 0.05),
              inset 0 -2px 0 rgba(0, 0, 0, 0.3),
              0 0 0 1px rgba(100, 116, 139, 0.3),
              0 0 60px rgba(100, 116, 139, 0.1)
            `,
            backdropFilter: 'blur(30px)',
            border: '2px solid transparent',
            backgroundClip: 'padding-box'
          }}
        >
          {/* 容器发光边框效果 */}
          <div
            className="absolute -inset-0.5 rounded-3xl z-[-1]"
            style={{
              background: `
                linear-gradient(135deg,
                  rgba(148, 163, 184, 0.4) 0%,
                  rgba(100, 116, 139, 0.6) 25%,
                  rgba(71, 85, 105, 0.8) 50%,
                  rgba(100, 116, 139, 0.6) 75%,
                  rgba(148, 163, 184, 0.4) 100%)
              `,
              animation: 'metalShine 4s ease-in-out infinite'
            }}
          />

          <h2
            className="text-center text-2xl font-bold mb-5 relative z-10"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #3b82f6 50%, #ffffff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
              letterSpacing: '1px'
            }}
          >
            企业注册
          </h2>

          {/* 手机号输入框 */}
          <div
            className="flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 relative overflow-hidden group"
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
              placeholder="请输入手机号"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
          </div>

          {/* 验证码输入框 */}
          <div
            className="flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 relative overflow-hidden group"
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
              <FontAwesomeIcon icon={faKey} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="请输入验证码"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
            <button
              className={`ml-2 px-3 py-2 text-xs rounded-xl whitespace-nowrap transition-all duration-300 ${
                countdown > 0 ? "opacity-60 cursor-not-allowed" : ""
              }`}
              style={{
                background: `
                  linear-gradient(135deg,
                    rgba(59, 130, 246, 0.9) 0%,
                    rgba(37, 99, 235, 1) 50%,
                    rgba(29, 78, 216, 1) 100%)
                `,
                color: 'white',
                boxShadow: `
                  0 8px 20px rgba(59, 130, 246, 0.4),
                  inset 0 1px 0 rgba(255, 255, 255, 0.2)
                `,
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.4)'
              }}
              onClick={handleSendCode}
              disabled={countdown > 0}
              onMouseEnter={(e) => {
                if (countdown === 0) {
                  e.target.style.transform = 'scale(1.05)';
                  e.target.style.boxShadow = '0 10px 25px rgba(59, 130, 246, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = `
                  0 8px 20px rgba(59, 130, 246, 0.4),
                  inset 0 1px 0 rgba(255, 255, 255, 0.2)
                `;
              }}
            >
              {countdown > 0 ? `重新发送(${countdown})` : "发送验证码"}
            </button>
          </div>

          {/* 联系人姓名输入框 */}
          <div
            className="flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 relative overflow-hidden group"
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
              <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入联系人姓名"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              autoComplete="name"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
          </div>

          {/* 企业名称输入框 */}
          <div
            className="flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 relative overflow-hidden group"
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
              <FontAwesomeIcon icon={faBuilding} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={enterpriseName}
              onChange={(e) => setEnterpriseName(e.target.value)}
              placeholder="请输入企业名称"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
          </div>

          {/* 企业工商登记号输入框 */}
          <div
            className="flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 relative overflow-hidden group"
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
              <FontAwesomeIcon icon={faIdCard} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={enterpriseRegNo}
              onChange={(e) => setEnterpriseRegNo(e.target.value)}
              placeholder="请输入企业工商登记号"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
          </div>

          {/* 密码输入框 */}
          <div
            className="relative flex items-center rounded-2xl py-3 px-4 mb-3 transition-all duration-300 overflow-hidden group"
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
              placeholder="请输入密码"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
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

          {/* 确认密码输入框 */}
          <div
            className="relative flex items-center rounded-2xl py-3 px-4 mb-4 transition-all duration-300 overflow-hidden group"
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
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-300 transition-colors duration-200"
              tabIndex={-1}
            >
              <FontAwesomeIcon
                icon={showConfirmPassword ? faEyeSlash : faEye}
              />
            </button>
          </div>

          {/* 提示信息 */}
          {errorMsg && (
            <div
              className="text-center mb-4 p-2 rounded-xl text-sm"
              style={{
                background: errorMsg.includes('验证码已发送')
                  ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(21, 128, 61, 0.3) 100%)'
                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(185, 28, 28, 0.3) 100%)',
                border: errorMsg.includes('验证码已发送')
                  ? '1px solid rgba(34, 197, 94, 0.4)'
                  : '1px solid rgba(239, 68, 68, 0.4)',
                color: errorMsg.includes('验证码已发送') ? '#86efac' : '#fca5a5',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
                boxShadow: errorMsg.includes('验证码已发送')
                  ? '0 8px 25px rgba(34, 197, 94, 0.2)'
                  : '0 8px 25px rgba(239, 68, 68, 0.2)'
              }}
            >
              {errorMsg}
            </div>
          )}
          {registerSuccess && (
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
              注册成功，正在跳转...
            </div>
          )}

          {/* 注册按钮 */}
          <button
            onClick={handleRegister}
            className="w-full py-3 rounded-2xl font-bold text-base mb-3 transition-all duration-400 relative overflow-hidden"
            style={{
              background: `
                linear-gradient(135deg,
                  rgba(139, 92, 246, 0.9) 0%,
                  rgba(124, 58, 237, 0.95) 50%,
                  rgba(109, 40, 217, 1) 100%)
              `,
              color: 'white',
              boxShadow: `
                0 15px 40px rgba(139, 92, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(139, 92, 246, 0.3)
              `,
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.3)',
              letterSpacing: '1px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px) scale(1.02)';
              e.target.style.boxShadow = `
                0 20px 50px rgba(139, 92, 246, 0.6),
                0 0 60px rgba(139, 92, 246, 0.4),
                0 0 0 1px rgba(139, 92, 246, 0.5)
              `;
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.boxShadow = `
                0 15px 40px rgba(139, 92, 246, 0.5),
                0 0 0 2px rgba(100, 116, 139, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.2),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 50px rgba(139, 92, 246, 0.3)
              `;
            }}
          >
            注册
          </button>

          {/* 返回登录按钮 */}
          <button
            onClick={() => navigate("/login")}
            className="w-full py-2.5 rounded-2xl font-semibold text-sm transition-all duration-400 relative overflow-hidden"
            style={{
              background: `
                linear-gradient(135deg,
                  rgba(30, 35, 45, 0.95) 0%,
                  rgba(45, 50, 65, 0.9) 25%,
                  rgba(55, 60, 75, 0.85) 50%,
                  rgba(45, 50, 65, 0.9) 75%,
                  rgba(30, 35, 45, 0.95) 100%)
              `,
              color: '#e2e8f0',
              border: '1px solid transparent',
              backgroundClip: 'padding-box',
              boxShadow: `
                0 15px 35px rgba(0, 0, 0, 0.5),
                inset 0 2px 0 rgba(255, 255, 255, 0.05),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 0 2px rgba(100, 116, 139, 0.3),
                0 0 40px rgba(100, 116, 139, 0.2)
              `,
              backdropFilter: 'blur(20px)',
              letterSpacing: '0.5px',
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px) scale(1.01)';
              e.target.style.color = '#f1f5f9';
              e.target.style.boxShadow = `
                0 20px 45px rgba(0, 0, 0, 0.6),
                0 0 40px rgba(148, 163, 184, 0.4),
                inset 0 2px 0 rgba(255, 255, 255, 0.08)
              `;
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.color = '#e2e8f0';
              e.target.style.boxShadow = `
                0 15px 35px rgba(0, 0, 0, 0.5),
                inset 0 2px 0 rgba(255, 255, 255, 0.05),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3),
                0 0 0 2px rgba(100, 116, 139, 0.3),
                0 0 40px rgba(100, 116, 139, 0.2)
              `;
            }}
          >
            返回登录
          </button>
        </div>
      </div>

      {/* 添加CSS动画样式 */}
      <style jsx>{`
        @keyframes backgroundPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }

        @keyframes metalShine {
          0%, 100% {
            background: linear-gradient(135deg,
              rgba(148, 163, 184, 0.3) 0%,
              rgba(100, 116, 139, 0.5) 50%,
              rgba(148, 163, 184, 0.3) 100%);
          }
          50% {
            background: linear-gradient(135deg,
              rgba(203, 213, 225, 0.4) 0%,
              rgba(148, 163, 184, 0.7) 50%,
              rgba(203, 213, 225, 0.4) 100%);
          }
        }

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

export default EnterpriseRegisterPage;
