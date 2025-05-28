import React, { useState } from "react";

const StoreDetailModal = ({ isOpen, onClose, store }) => {
  const [activeTab, setActiveTab] = useState("设备");

  if (!isOpen || !store) return null;

  // 模拟设备数据，实际可从接口获取
  const devices = [
    {
      id: 1,
      name: "汽油尾气治理机(SN:YZH-E0607)",
      channels: [
        { seq: 1, channel: "通道1", protocol: "浙大鸣泉MQW-511", port: "COM1" },
        { seq: 2, channel: "通道2", protocol: "", port: "" },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 overflow-auto">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-5xl max-h-[90vh] overflow-y-auto flex gap-6">
        <h2 className="text-lg font-bold mb-4 w-full">门店详情</h2>

        {/* 左侧基础资料 */}
        <div className="bg-white border border-gray-300 rounded p-4 w-1/3">
          <div className="font-semibold mb-4">基础资料</div>
          <table className="w-full text-sm border-collapse border border-gray-300">
            <tbody>
              <tr className="border border-gray-300">
                <td className="border border-gray-300 p-2 font-medium w-1/4">
                  名称
                </td>
                <td className="border border-gray-300 p-2">{store.name}</td>
              </tr>
              <tr className="border border-gray-300">
                <td className="border border-gray-300 p-2 font-medium">地区</td>
                <td className="border border-gray-300 p-2">
                  {store.province} {store.city} {store.district}
                </td>
              </tr>
              <tr className="border border-gray-300">
                <td className="border border-gray-300 p-2 font-medium">地址</td>
                <td className="border border-gray-300 p-2">
                  {store.registerAddress}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 右侧标签页和内容 */}
        <div className="flex-1 flex flex-col">
          {/* 标签页 */}
          <div className="flex border-b mb-4">
            {["IM平台", "设备", "DPF", "员工"].map((tab) => (
              <button
                key={tab}
                className={`px-4 py-2 -mb-px border-b-2 font-medium ${
                  activeTab === tab
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-blue-600"
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
            <button className="ml-auto border px-3 py-1 rounded hover:bg-gray-100">
              绑定新设备
            </button>
          </div>

          {/* 标签内容 */}
          {activeTab === "设备" && (
            <div className="flex-1 overflow-auto">
              <div className="flex justify-between items-center mb-2">
                <div className="font-semibold text-lg">{devices[0].name}</div>
                <div className="space-x-2">
                  <button className="border px-3 py-1 rounded hover:bg-gray-100">
                    详情
                  </button>
                  <button className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
                    解绑设备
                  </button>
                </div>
              </div>

              <table className="w-full border border-gray-300 text-sm text-left text-gray-700">
                <thead className="bg-gray-100 border-b border-gray-300">
                  <tr>
                    <th className="border-r border-gray-300 p-2">序号</th>
                    <th className="border-r border-gray-300 p-2">通道</th>
                    <th className="border-r border-gray-300 p-2">
                      通讯协议(绑定设备)
                    </th>
                    <th className="border-r border-gray-300 p-2">串口号</th>
                    <th className="p-2">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {devices[0].channels.map((ch) => (
                    <tr key={ch.seq} className="border-t border-gray-300">
                      <td className="border-r border-gray-300 p-2">{ch.seq}</td>
                      <td className="border-r border-gray-300 p-2">
                        {ch.channel}
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        <select className="border rounded px-2 py-1 w-full">
                          <option value="">{ch.protocol || "请选择"}</option>
                          {/* 这里可以添加更多选项 */}
                        </select>
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        <input
                          type="text"
                          className="border rounded px-2 py-1 w-full"
                          placeholder="串口号：如COM2"
                          defaultValue={ch.port}
                        />
                      </td>
                      <td className="p-2">
                        <button className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
                          设置
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab !== "设备" && (
            <div className="text-gray-500 text-center py-10">
              {activeTab} 内容待实现
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end space-x-2 w-full">
          <button
            className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
            onClick={onClose}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreDetailModal;
