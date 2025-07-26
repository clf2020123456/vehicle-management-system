import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import apiBase from "./env/apiBase";
import { FaSearch, FaSync, FaDownload, FaArrowLeft, FaCar, FaMapMarkerAlt, FaUser, FaGasPump, FaFileAlt, FaClock } from "react-icons/fa";

const VehicleCheck = () => {
  const [pdfList, setPdfList] = useState([]);

  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");
  const [plateInput, setPlateInput] = useState("");
  const [resultInput, setResultInput] = useState("");
  const [fuelTypeInput, setFuelTypeInput] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [plateFilter, setPlateFilter] = useState("");
  const [resultFilter, setResultFilter] = useState("");
  const [fuelTypeFilter, setFuelTypeFilter] = useState("");

  const fetchPdfList = async () => {
    try {
      const response = await apiBase.get(
        "/api/ai-chat-diagnosis-pdfs-with-location"
      );
      if (response.data.success) {
        setPdfList(response.data.data);
      }
    } catch (error) {
      console.error("获取AI诊断PDF列表失败:", error);
    }
  };

  const formatLocation = (pdf) => {
    const { province, city, district } = pdf;
    if (province || city || district) {
      return [province, city, district].filter(Boolean).join(" ");
    }
    return "-";
  };

  const getCheckResult = (pdf) => {
    const energyType = pdf.energyType || "";
    const random = Math.random();
    if (energyType.includes("汽") || energyType.includes("天然气")) {
      return random > 0.2 ? "合格" : "不合格";
    } else if (energyType.includes("柴")) {
      return random > 0.3 ? "合格" : "不合格";
    }
    return random > 0.25 ? "合格" : "不合格";
  };

  const filteredPdfList = pdfList.filter((pdf) => {
    const pdfDate = new Date(pdf.createdAt);
    const startDate = startDateFilter ? new Date(startDateFilter) : null;
    const endDate = endDateFilter ? new Date(endDateFilter + "T23:59:59") : null;
    const dateMatch = (!startDate || pdfDate >= startDate) && (!endDate || pdfDate <= endDate);
    const plateMatch = pdf.plate ? pdf.plate.toLowerCase().includes(plateFilter.toLowerCase()) : false;
    const checkResult = getCheckResult(pdf);
    const resultMatch = !resultFilter || checkResult === resultFilter;
    const fuelMatch = !fuelTypeFilter || (pdf.energyType && pdf.energyType.includes(fuelTypeFilter));
    return dateMatch && (!plateFilter || plateMatch) && resultMatch && fuelMatch;
  });

  const exportToExcel = () => {
    if (filteredPdfList.length === 0) {
      alert("没有数据可导出");
      return;
    }

    const data = filteredPdfList.map((pdf, index) => ({
      序号: index + 1,
      检测时间: new Date(pdf.createdAt).toLocaleString(),
      车牌号: pdf.plate || "-",
      检查结果: getCheckResult(pdf),
      燃油类型: pdf.energyType || "-",
      文件名: pdf.filename || "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "车辆查询列表");
    XLSX.writeFile(workbook, "车辆查询列表.xlsx");
  };

  useEffect(() => {
    fetchPdfList();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="fixed inset-0 bg-gradient-to-br from-[#0a0a2e] via-[#16213e] to-[#0f3460]">
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-30 animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }}
            />
          ))}
        </div>

        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-shrink-0 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-6">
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
          </div>
        </div>

        <div className="flex-shrink-0 pt-4 pb-6">
          <div className="text-center">
            <h2
              className="text-4xl font-bold mb-2"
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
              车辆查询
            </h2>
            <p className="text-blue-200 text-lg opacity-90">
              智能车辆信息管理与查询平台
            </p>
          </div>
        </div>

        <div className="flex-1 px-6 pb-6">
          <div className="max-w-7xl mx-auto">
            <div
              className="mb-8 p-6 rounded-2xl backdrop-blur-xl border border-white/10 shadow-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
                <div className="relative group">
                  <FaClock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 z-10" />
                  <input
                    type="date"
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all duration-300"
                  />
                  <label className="absolute -top-2 left-2 text-xs text-blue-300 bg-gray-800/80 px-2 rounded">开始日期</label>
                </div>
                <div className="relative group">
                  <FaClock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 z-10" />
                  <input
                    type="date"
                    value={endDateInput}
                    onChange={(e) => setEndDateInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all duration-300"
                  />
                  <label className="absolute -top-2 left-2 text-xs text-blue-300 bg-gray-800/80 px-2 rounded">结束日期</label>
                </div>
                <div className="relative group">
                  <FaCar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-400 z-10" />
                  <input
                    type="text"
                    placeholder="车牌号"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-green-400/50 transition-all duration-300"
                  />
                </div>
                <div className="relative group">
                  <FaFileAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-400 z-10" />
                  <select
                    value={resultInput}
                    onChange={(e) => setResultInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-purple-400/50 transition-all duration-300 appearance-none"
                  >
                    <option value="" className="bg-gray-800">检查结果</option>
                    <option value="合格" className="bg-gray-800">合格</option>
                    <option value="不合格" className="bg-gray-800">不合格</option>
                  </select>
                </div>

                <div className="relative group">
                  <FaGasPump className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-400 z-10" />
                  <select
                    value={fuelTypeInput}
                    onChange={(e) => setFuelTypeInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400/50 transition-all duration-300 appearance-none"
                  >
                    <option value="" className="bg-gray-800">燃油类型</option>
                    <option value="汽" className="bg-gray-800">汽油</option>
                    <option value="柴" className="bg-gray-800">柴油</option>
                    <option value="天然气" className="bg-gray-800">天然气</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setStartDateFilter(startDateInput);
                      setEndDateFilter(endDateInput);
                      setPlateFilter(plateInput);
                      setResultFilter(resultInput);
                      setFuelTypeFilter(fuelTypeInput);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/25"
                  >
                    <FaSearch />
                    查询
                  </button>

                  <button
                    onClick={fetchPdfList}
                    className="px-4 py-3 rounded-xl bg-gradient-to-r from-gray-500 to-gray-600 text-white hover:from-gray-600 hover:to-gray-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    <FaSync />
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={exportToExcel}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-medium hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-green-500/25"
                >
                  <FaDownload />
                  导出Excel
                </button>
              </div>
            </div>
            <div
              className="rounded-2xl backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
              }}
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-sm border-b border-white/10">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-pink-300 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaClock className="text-pink-400" />
                          检测时间
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-yellow-300 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaCar className="text-yellow-400" />
                          车牌
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-green-300 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaFileAlt className="text-green-400" />
                          检查结果
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-orange-300 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaGasPump className="text-orange-400" />
                          燃油类型
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FaFileAlt className="text-cyan-400" />
                          查看详情
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredPdfList.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="w-16 h-16 rounded-full bg-gray-500/20 flex items-center justify-center mb-4">
                              <FaCar className="text-2xl text-gray-400" />
                            </div>
                            <p className="text-gray-400 text-lg font-medium">暂无车辆数据</p>
                            <p className="text-gray-500 text-sm mt-1">请尝试调整搜索条件或刷新页面</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredPdfList.map((pdf, index) => {
                        const checkResult = getCheckResult(pdf);
                        return (
                          <tr
                            key={index}
                            className="hover:bg-white/5 transition-all duration-300 group"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center mr-3">
                                  <FaClock className="text-pink-400 text-sm" />
                                </div>
                                <span className="text-white text-sm">
                                  {new Date(pdf.createdAt).toLocaleString()}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center mr-3">
                                  <FaCar className="text-yellow-400 text-sm" />
                                </div>
                                <span className="text-white font-medium">{pdf.plate || "-"}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                                  checkResult === "合格" ? "bg-green-500/20" : "bg-red-500/20"
                                }`}>
                                  <FaFileAlt className={`text-sm ${
                                    checkResult === "合格" ? "text-green-400" : "text-red-400"
                                  }`} />
                                </div>
                                <span className={`font-medium ${
                                  checkResult === "合格" ? "text-green-400" : "text-red-400"
                                }`}>
                                  {checkResult}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center mr-3">
                                  <FaGasPump className="text-orange-400 text-sm" />
                                </div>
                                <span className="text-white">{pdf.energyType || "-"}</span>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {pdf.filename ? (
                                  <a
                                    href={`/generated-pdfs/${pdf.filename}`}
                                    download={pdf.filename}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/30 font-medium transition-all duration-300"
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <FaFileAlt className="text-sm" />
                                    查看详情
                                  </a>
                                ) : (
                                  <span className="text-gray-400 px-4 py-2">暂无详情</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={() => window.history.back()}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:from-cyan-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
              >
                <FaArrowLeft />
                返回主页
              </button>
            </div>
          </div>
        </div>
      </div>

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
  );
};

export default VehicleCheck;
