import React from "react";

const InspectionList = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">检测单管理</h1>

      {/* 操作按钮 */}
      <div className="flex space-x-4 mb-6">
        <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
          新增
        </button>
        <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
          批量删除
        </button>
        <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          查找
        </button>
      </div>

      {/* 表格占位 */}
      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          这里将显示检测单列表（订单号、车架号、车型、发动机号、年份、检测结果...）
        </p>
      </div>
    </div>
  );
};

export default InspectionList;
