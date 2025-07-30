import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const DieselAIDiagnosisReport = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const reportData = location.state?.reportData;

  if (!reportData) {
    return (
      <div className="p-6 text-center text-red-600">
        未提供诊断报告数据。
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          返回
        </button>
      </div>
    );
  }

  const {
    obdResult,
    exhaustResult,
    highSmokeValue,
    highSmokeLimit,
    noxValue,
    noxLimit,
    aiDiagnosis,
  } = reportData;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow-md text-gray-900">
      <h2 className="text-2xl font-bold mb-4 text-center">柴油车AI诊断报告</h2>

      <section className="mb-6">
        <h3 className="font-semibold mb-2">OBD诊断结果</h3>
        <p>{obdResult || "无数据"}</p>
      </section>

      <section className="mb-6">
        <h3 className="font-semibold mb-2">尾气诊断结果</h3>
        <p>{exhaustResult || "无数据"}</p>
      </section>

      <section className="mb-6">
        <h3 className="font-semibold mb-2">检测值与标准限值</h3>
        <table className="w-full border border-gray-300 text-center">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-1">检测项目</th>
              <th className="border border-gray-300 px-2 py-1">检测值</th>
              <th className="border border-gray-300 px-2 py-1">标准限值</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 px-2 py-1">烟度</td>
              <td className="border border-gray-300 px-2 py-1">
                {highSmokeValue ?? "--"}
              </td>
              <td className="border border-gray-300 px-2 py-1">
                {highSmokeLimit ?? "<=0.8"}
              </td>
            </tr>
            <tr>
              <td className="border border-gray-300 px-2 py-1">NOx 氮氧化物</td>
              <td className="border border-gray-300 px-2 py-1">
                {noxValue ?? "--"}
              </td>
              <td className="border border-gray-300 px-2 py-1">
                {noxLimit ?? "<=1200"}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="mb-6">
        <h3 className="font-semibold mb-2">AI诊断结果</h3>
        <p>{aiDiagnosis || "无诊断结果"}</p>
      </section>

      <div className="text-center">
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          返回
        </button>
      </div>
    </div>
  );
};

export default DieselAIDiagnosisReport;
