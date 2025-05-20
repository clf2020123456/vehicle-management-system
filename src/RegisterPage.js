import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faPhone,
  faKey,
} from "@fortawesome/free-solid-svg-icons";

const RegisterPage = () => {
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = () => {
    // 注册逻辑
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <div className="bg-blue-500 h-[40%] w-full"></div>
      <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-lg rounded-md p-8 w-[350px]">
          <h2 className="text-center text-lg font-semibold text-gray-800 mb-6">
            注册
          </h2>

          <div className="flex items-center border rounded mb-4">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入手机号"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          <div className="flex items-center border rounded mb-4">
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="请输入验证码"
              className="w-full p-2 focus:outline-none"
            />
            <button className="ml-2 bg-blue-500 text-white py-1 px-2 rounded">
              发送验证码
            </button>
          </div>

          <div className="flex items-center border rounded mb-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入真实姓名"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          <div className="flex items-center border rounded mb-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          <div className="flex items-center border rounded mb-4">
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              className="w-full p-2 focus:outline-none"
            />
          </div>

          <button
            onClick={handleRegister}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
          >
            注册
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
