import React from "react";

const DeviceManagement = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">设备管理</h1>

      <div className="flex space-x-4 mb-6">
        <button className="bg-green-500 text-white px-4 py-2 rounded">
          添加设备
        </button>
        <button className="bg-yellow-500 text-white px-4 py-2 rounded">
          修改信息
        </button>
        <button className="bg-red-500 text-white px-4 py-2 rounded">
          删除设备
        </button>
      </div>

      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          设备信息（ID、名称、厂牌、型号、所属门店等）将在此处展示。
        </p>
      </div>
    </div>
  );
};

export default DeviceManagement;
