import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faPhone,
  faKey,
  faEye,
  faEyeSlash,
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
    <div className="flex flex-col h-screen bg-[#080532] text-white">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full"></div>

      {/* 注册框 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="mb-4 text-center text-lg font-semibold text-white">
          尾气精灵AI智能诊断系统
        </div>
        <div className="shadow-lg rounded-2xl p-10 w-[420px] max-w-full">
          <h2 className="text-center text-3xl font-bold text-white mb-8">
            企业注册
          </h2>

          {/* 手机号 */}
          <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faPhone} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入手机号"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
            />
          </div>

          {/* 验证码 */}
          <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faKey} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="请输入验证码"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
            />
            <button
              className={`ml-2 bg-gradient-to-br from-[#00C6FF] to-[#0072FF] text-white px-3 h-10 text-sm rounded whitespace-nowrap hover:brightness-110 transition-all duration-300 ${
                countdown > 0 ? "opacity-60 cursor-not-allowed" : ""
              }`}
              onClick={handleSendCode}
              disabled={countdown > 0}
            >
              {countdown > 0 ? `重新发送(${countdown})` : "发送验证码"}
            </button>
          </div>

          {/* 联系人姓名 */}
          <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入联系人姓名"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              autoComplete="name"
            />
          </div>

          {/* 企业名称 */}
          <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={enterpriseName}
              onChange={(e) => setEnterpriseName(e.target.value)}
              placeholder="请输入企业名称"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
            />
          </div>

          {/* 企业工商登记号 */}
          <div className="flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={enterpriseRegNo}
              onChange={(e) => setEnterpriseRegNo(e.target.value)}
              placeholder="请输入企业工商登记号"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
            />
          </div>

          {/* 密码 */}
          <div className="relative flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-4">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faLock} className="w-5 h-5" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          {/* 确认密码 */}
          <div className="relative flex items-center bg-transparent border border-[#4c4cff] rounded-md py-3 px-2 mb-6">
            <span className="px-2 text-white">
              <FontAwesomeIcon icon={faLock} className="w-5 h-5" />
            </span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white"
              tabIndex={-1}
            >
              <FontAwesomeIcon
                icon={showConfirmPassword ? faEyeSlash : faEye}
              />
            </button>
          </div>

          {/* 提示信息 */}
          {errorMsg && (
            <div className="text-red-400 text-sm mb-4 text-center">
              {errorMsg}
            </div>
          )}
          {registerSuccess && (
            <div className="text-green-400 text-sm mb-4 text-center">
              注册成功，正在跳转...
            </div>
          )}

          {/* 注册按钮 */}
          <button
            onClick={handleRegister}
            className="w-full bg-gradient-to-br from-[#68D391] to-[#38A169] text-white py-3 rounded-xl shadow-lg hover:brightness-110 transition duration-300"
          >
            注册
          </button>

          {/* 返回登录按钮 */}
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-gradient-to-br from-[#63B3ED] to-[#3182CE] text-white py-3 rounded-xl mt-4 hover:brightness-110 transition-all duration-300"
          >
            返回登录
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnterpriseRegisterPage;
