import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTools,
  FaHeartbeat,
  FaLaptopMedical,
  FaUserShield,
  FaSignOutAlt,
} from "react-icons/fa";

const UserHomePageEnterprise = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "user";
  const [showRepairOptions, setShowRepairOptions] = React.useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userName, setUserName] = useState("企业用户");

  // 获取用户信息
  useEffect(() => {
    const storedUserName = localStorage.getItem("userName");
    if (storedUserName) {
      setUserName(storedUserName);
    }
  }, []);

  // 时间更新
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loginUser");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 6) return "深夜好";
    if (hour < 12) return "上午好";
    if (hour < 18) return "下午好";
    return "晚上好";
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

      <div className="relative z-10 min-h-screen flex flex-col">

        {/* 顶部导航栏 */}
        <header className="w-full p-6">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            {/* 左侧：问候语和时间 */}
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold text-white mb-1">
                {getGreeting()}，{userName}！
              </h1>
              <p className="text-blue-200 text-sm opacity-80">
                {currentTime.toLocaleString('zh-CN', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </p>
            </div>
          </div>
        </header>

        {/* 主要内容区域 */}
        <main className="flex-1 px-6 pb-6">
          <div className="max-w-7xl mx-auto">
          {/* 系统标题卡片 */}
          <div
            className="mb-8 text-center p-8 rounded-3xl relative overflow-hidden"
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
              className="text-4xl font-bold relative z-10 text-center mb-4"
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

          {/* 功能模块网格 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {!showRepairOptions && (
              <>
                {/* 1. 维修登记 */}
                <button
                  className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                  onClick={() => setShowRepairOptions(!showRepairOptions)}
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(124, 58, 237, 0.2) 100%)
                    `,
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 10px 30px rgba(139, 92, 246, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 20px 50px rgba(139, 92, 246, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 10px 30px rgba(139, 92, 246, 0.2)';
                  }}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-4 rounded-full bg-purple-500/20 group-hover:bg-purple-500/30 transition-all duration-300">
                      <FaTools className="text-purple-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <h3 className="text-white text-lg font-semibold mb-2">维修登记</h3>
                    <p className="text-purple-200 text-sm opacity-80">车辆维修信息登记管理</p>
                  </div>
                  {/* 悬浮发光效果 */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{
                         background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)',
                         boxShadow: 'inset 0 0 20px rgba(139, 92, 246, 0.3)'
                       }}
                  />
                </button>
              </>
            )}

            {showRepairOptions && (
              <>
                {/* 车辆登记 */}
                <button
                  className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                  onClick={() => navigate("/repair-level-register")}
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.2) 100%)
                    `,
                    border: '1px solid rgba(251, 191, 36, 0.3)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 10px 30px rgba(251, 191, 36, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 20px 50px rgba(251, 191, 36, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 10px 30px rgba(251, 191, 36, 0.2)';
                  }}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-4 rounded-full bg-yellow-500/20 group-hover:bg-yellow-500/30 transition-all duration-300">
                      <FaTools className="text-yellow-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <h3 className="text-white text-lg font-semibold mb-2">车辆登记</h3>
                    <p className="text-yellow-200 text-sm opacity-80">车辆信息登记管理</p>
                  </div>
                  {/* 悬浮发光效果 */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{
                         background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%)',
                         boxShadow: 'inset 0 0 20px rgba(251, 191, 36, 0.3)'
                       }}
                  />
                </button>

                {/* 车辆查询 */}
                <button
                  className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                  onClick={() => navigate("/vehicle-check")}
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(37, 99, 235, 0.2) 100%)
                    `,
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 20px 50px rgba(59, 130, 246, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 10px 30px rgba(59, 130, 246, 0.2)';
                  }}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-4 rounded-full bg-blue-500/20 group-hover:bg-blue-500/30 transition-all duration-300">
                      <FaUserShield className="text-blue-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <h3 className="text-white text-lg font-semibold mb-2">车辆查询</h3>
                    <p className="text-blue-200 text-sm opacity-80">车辆信息查询管理</p>
                  </div>
                  {/* 悬浮发光效果 */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{
                         background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)',
                         boxShadow: 'inset 0 0 20px rgba(59, 130, 246, 0.3)'
                       }}
                  />
                </button>
              </>
            )}

            {!showRepairOptions && (
              <>
                {/* 2. AI尾气检测 */}
                <button
                  className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                  onClick={() => navigate("/inspection-list")}
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(37, 99, 235, 0.2) 100%)
                    `,
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 20px 50px rgba(59, 130, 246, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 10px 30px rgba(59, 130, 246, 0.2)';
                  }}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-4 rounded-full bg-blue-500/20 group-hover:bg-blue-500/30 transition-all duration-300">
                      <FaHeartbeat className="text-blue-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <h3 className="text-white text-lg font-semibold mb-2">AI尾气检测</h3>
                    <p className="text-blue-200 text-sm opacity-80">智能尾气排放检测分析</p>
                  </div>
                  {/* 悬浮发光效果 */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{
                         background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)',
                         boxShadow: 'inset 0 0 20px rgba(59, 130, 246, 0.3)'
                       }}
                  />
                </button>

                {/* 3. 尾气AI诊断 */}
                <button
                  className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                  onClick={() => navigate("/ai-diagnosis")}
                  style={{
                    background: `
                      linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, rgba(219, 39, 119, 0.2) 100%)
                    `,
                    border: '1px solid rgba(236, 72, 153, 0.3)',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 10px 30px rgba(236, 72, 153, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 20px 50px rgba(236, 72, 153, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 10px 30px rgba(236, 72, 153, 0.2)';
                  }}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-4 rounded-full bg-pink-500/20 group-hover:bg-pink-500/30 transition-all duration-300">
                      <FaLaptopMedical className="text-pink-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <h3 className="text-white text-lg font-semibold mb-2">尾气AI诊断</h3>
                    <p className="text-pink-200 text-sm opacity-80">AI智能尾气诊断分析</p>
                  </div>
                  {/* 悬浮发光效果 */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{
                         background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(219, 39, 119, 0.1) 100%)',
                         boxShadow: 'inset 0 0 20px rgba(236, 72, 153, 0.3)'
                       }}
                  />
                </button>
              </>
            )}

            {!showRepairOptions && role === "vip" && (
              <button
                className="group relative p-6 rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                onClick={() => navigate("/inspection")}
                style={{
                  background: `
                    linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(22, 163, 74, 0.2) 100%)
                  `,
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 10px 30px rgba(34, 197, 94, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = '0 20px 50px rgba(34, 197, 94, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = '0 10px 30px rgba(34, 197, 94, 0.2)';
                }}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 p-4 rounded-full bg-green-500/20 group-hover:bg-green-500/30 transition-all duration-300">
                    <FaUserShield className="text-green-400 w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="text-white text-lg font-semibold mb-2">超级管理中心</h3>
                  <p className="text-green-200 text-sm opacity-80">系统管理与高级配置</p>
                </div>
                {/* 悬浮发光效果 */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                     style={{
                       background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(22, 163, 74, 0.1) 100%)',
                       boxShadow: 'inset 0 0 20px rgba(34, 197, 94, 0.3)'
                     }}
                />
              </button>
            )}
          </div>

          {/* 底部操作按钮 */}
          <div className="flex justify-center mt-8">
            {showRepairOptions ? (
              <button
                className="group relative px-8 py-4 rounded-2xl transition-all duration-500 hover:scale-105"
                onClick={() => setShowRepairOptions(false)}
                style={{
                  background: `
                    linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(37, 99, 235, 0.2) 100%)
                  `,
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = '0 20px 50px rgba(59, 130, 246, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = '0 10px 30px rgba(59, 130, 246, 0.2)';
                }}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-white font-semibold">返回主菜单</span>
                </div>
                {/* 悬浮发光效果 */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                     style={{
                       background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)',
                       boxShadow: 'inset 0 0 20px rgba(59, 130, 246, 0.3)'
                     }}
                />
              </button>
            ) : (
              <button
                className="group relative px-8 py-4 rounded-2xl transition-all duration-500 hover:scale-105"
                onClick={handleLogout}
                style={{
                  background: `
                    linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.2) 100%)
                  `,
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 10px 30px rgba(239, 68, 68, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = '0 20px 50px rgba(239, 68, 68, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = '0 10px 30px rgba(239, 68, 68, 0.2)';
                }}
              >
                <div className="flex items-center space-x-3">
                  <FaSignOutAlt className="text-red-400 w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-white font-semibold">安全退出</span>
                </div>
                {/* 悬浮发光效果 */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                     style={{
                       background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%)',
                       boxShadow: 'inset 0 0 20px rgba(239, 68, 68, 0.3)'
                     }}
                />
              </button>
            )}
          </div>
          </div>
        </main>

        {/* CSS动画样式 */}
        <style jsx>{`
          @keyframes backgroundPulse {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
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
    </div>
  );
};

export default UserHomePageEnterprise;
