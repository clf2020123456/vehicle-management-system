import React from "react";

const ReportManagement = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">报表管理</h1>

      <div className="flex space-x-4 mb-6">
        <button className="bg-green-500 text-white px-4 py-2 rounded">
          新增报表
        </button>
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          编辑报表
        </button>
        <button className="bg-red-500 text-white px-4 py-2 rounded">
          删除报表
        </button>
      </div>

      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          这里是报表管理区域，例如设备使用统计、检测记录统计等。
        </p>
      </div>
    </div>
  );
};

export default ReportManagement;
