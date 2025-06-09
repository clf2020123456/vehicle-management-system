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
        setTimeout(() => {
          if (res.data.role === "user") {
            navigate("/user-home/user-tab");
          } else if (res.data.role === "enterprise_user") {
            navigate("/user-home/enterprise-tab");
          } else if (res.data.role === "vip") {
            navigate("/user-home/enterprise-tab");
          } else {
            navigate("/user-home");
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
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>

      {/* 登陆框 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="mb-4 text-center text-lg font-semibold text-white">
          尾气精灵AI智能诊断系统
        </div>
        <div className="bg-white shadow-md rounded-lg p-10 w-[380px]">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-8">
            登录
          </h2>

          {/* 手机号 */}
          <div className="flex items-center border-b-2 border-gray-200 py-2 mb-4">
            <span className="px-3 text-gray-500">
              <FontAwesomeIcon icon={faPhone} className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入手机号"
              className="w-full px-4 py-2 text-gray-700 focus:outline-none"
            />
          </div>

          {/* 密码 */}
          <div className="relative flex items-center border-b-2 border-gray-200 py-2 mb-6">
            <span className="px-3 text-gray-500">
              <FontAwesomeIcon icon={faLock} className="w-5 h-5" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full px-4 py-2 text-gray-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              tabIndex={-1}
            >
              <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
            </button>
          </div>

          {/* 提示信息 */}
          {errorMsg && (
            <div className="text-red-500 text-sm mb-4 text-center">
              {errorMsg}
            </div>
          )}
          {loginSuccess && (
            <div className="text-green-600 text-sm mb-4 text-center">
              登录成功，正在跳转...
            </div>
          )}

          {/* 登录按钮 */}
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300"
          >
            登录
          </button>

          {/* 切换注册页面按钮 */}
          <button
            onClick={() => navigate("/register")}
            className="w-full bg-sky-500 text-white py-3 rounded-lg mt-4 hover:bg-sky-600 transition-all duration-300"
          >
            个人注册
          </button>
          {/* 企业注册按钮 */}
          <button
            onClick={() => navigate("/enterprise-register")}
            className="w-full bg-green-600 text-white py-3 rounded-lg mt-4 hover:bg-green-700 transition-all duration-300"
          >
            企业注册
          </button>

          {/* 切换忘记密码页面按钮 */}
          <button
            onClick={() => navigate("/forgot-password")}
            className="w-full bg-sky-500 text-white py-3 rounded-lg mt-4 hover:bg-sky-600 transition-all duration-300"
          >
            忘记密码
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
