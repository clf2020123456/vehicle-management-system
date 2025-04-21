import React from "react";

const AiDiagnosis = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">AI诊断结果</h1>

      <div className="mb-4">
        <button className="bg-indigo-500 text-white px-4 py-2 rounded">
          导入数据
        </button>
      </div>

      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          系统自动分析结果将在此处展示。支持导入车辆检测数据，AI输出诊断建议。
        </p>
      </div>
    </div>
  );
};

export default AiDiagnosis;
