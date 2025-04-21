import React from "react";

const StoreManagement = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">门店管理</h1>

      <div className="flex space-x-4 mb-6">
        <button className="bg-green-500 text-white px-4 py-2 rounded">
          添加门店
        </button>
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          修改信息
        </button>
        <button className="bg-gray-500 text-white px-4 py-2 rounded">
          查找门店
        </button>
      </div>

      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          门店列表将显示在这里（名称、法人、地址、联系方式、营业执照等）
        </p>
      </div>
    </div>
  );
};

export default StoreManagement;
