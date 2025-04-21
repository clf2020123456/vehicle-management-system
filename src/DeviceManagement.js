import React, { useState } from "react";
import DeviceDetailModal from "./components/DeviceDetailModal";
import AddDeviceModal from "./components/AddDeviceModal";

const devices = [
  {
    id: "YZH-E0839",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-21 12:37:52",
  },
  {
    id: "YZH-E0838",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-16 12:53:32",
  },
  {
    id: "YZH-E0837",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-15 16:42:15",
  },
  {
    id: "YZH-E0836",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-15 11:01:11",
  },
  {
    id: "YZH-E0835",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-11 14:00:35",
  },
  {
    id: "YZH-E0834",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-11 11:05:20",
  },
  {
    id: "YZH-E0833",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-08 16:10:09",
  },
  {
    id: "YZH-E0832",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-04 11:13:19",
  },
  {
    id: "YZH-E0831",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-03 12:20:07",
  },
  {
    id: "YZH-E0830",
    type: "通信模块",
    name: "HT",
    brand: "HT",
    time: "2025-04-03 10:25:50",
  },
];

const DeviceManagement = () => {
  const [searchText, setSearchText] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deviceList, setDeviceList] = useState(devices);

  const handleDetail = (device) => {
    setSelectedDevice(device);
    setDetailOpen(true);
  };

  const handleSearch = () => {
    console.log("搜索设备号：", searchText);
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">设备管理</h1>

      {/* 搜索栏 */}
      <div className="flex items-center space-x-4 mb-4">
        <label className="text-sm text-gray-700">设备号</label>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="请输入设备号"
          className="border px-3 py-2 rounded w-60"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          查询
        </button>
        <div className="flex-1" />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => setAddModalOpen(true)}
        >
          + 添加
        </button>
      </div>

      {/* 表格 */}
      <div className="bg-white shadow rounded p-4 overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">设备号</th>
              <th className="p-2">设备类型</th>
              <th className="p-2">设备名称</th>
              <th className="p-2">设备品牌</th>
              <th className="p-2">创建时间</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {deviceList.map((d, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="p-2">{d.id}</td>
                <td className="p-2">{d.type}</td>
                <td className="p-2">{d.name}</td>
                <td className="p-2">{d.brand}</td>
                <td className="p-2">{d.time}</td>
                <td className="p-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => handleDetail(d)}
                  >
                    详情
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="flex justify-end mt-4 space-x-2 text-sm text-gray-500">
        <span className="cursor-pointer px-2 py-1 border rounded bg-blue-100 text-blue-700">
          1
        </span>
        <span className="cursor-pointer px-2 py-1 border rounded">2</span>
        <span className="cursor-pointer px-2 py-1 border rounded">3</span>
        <span className="cursor-pointer px-2 py-1 border rounded">...</span>
        <span className="cursor-pointer px-2 py-1 border rounded">111</span>
      </div>

      <DeviceDetailModal
        isOpen={detailOpen}
        device={selectedDevice}
        onClose={() => setDetailOpen(false)}
      />
      <AddDeviceModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={(newDevice) => {
          setDeviceList((prev) => [newDevice, ...prev]);
        }}
      />
    </div>
  );
};

export default DeviceManagement;
