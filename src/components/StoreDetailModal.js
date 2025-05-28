import React, { useState } from "react";

const StoreDetailModal = ({ isOpen, onClose, store }) => {
  const [activeTab, setActiveTab] = useState("设备");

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

  const [employees, setEmployees] = useState([
    { id: 1, phone: "15957293673", name: "李诗颖", role: "管理员" },
    { id: 2, phone: "17858760039", name: "李诗颖", role: "管理员" },
  ]);

  if (!isOpen || !store) return null;

  const handleDeleteEmployee = (id) => {
    if (window.confirm("确定要删除该员工吗？")) {
      // 调用删除接口，示例使用 fetch
      fetch(`/store/employee/${id}`, {
        method: "DELETE",
      })
        .then((res) => {
          if (res.ok) {
            // 删除成功，更新本地状态
            setEmployees((prev) => prev.filter((emp) => emp.id !== id));
          } else {
            alert("删除失败");
          }
        })
        .catch(() => {
          alert("删除失败");
        });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-auto p-4">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto flex flex-col gap-6">
        <h2 className="text-3xl font-bold mb-4 w-full text-center text-gray-800">
          门店详情
        </h2>

        {/* 主体内容区域 */}
        <div className="flex gap-6 flex-1 min-h-0">
          {/* 左侧基础资料 */}
          <div className="rounded-lg w-1/3   overflow-auto">
            <div className="  border border-gray-300  font-semibold mb-3 text-lg text-gray-700 px-4 py-2 border-b border-gray-300 rounded-t-lg bg-gradient-to-r from-blue-100 to-blue-50">
              基础资料
            </div>
            <div className="  border border-gray-300  text-sm text-gray-800 px-6 py-5 space-y-5 bg-white rounded-b-lg  ">
              <div className="flex items-center border-b border-gray-300 pb-3">
                <div className="w-1/3 font-semibold text-blue-700">名称</div>
                <div className="flex-1 text-gray-900">{store.name}</div>
              </div>
              <div className="flex items-center border-b border-gray-300 pb-3">
                <div className="w-1/3 font-semibold text-blue-700">地区</div>
                <div className="flex-1 text-gray-900">
                  {store.province} {store.city} {store.district}
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-1/3 font-semibold text-blue-700">地址</div>
                <div className="flex-1 text-gray-900">
                  {store.registerAddress}
                </div>
              </div>
            </div>
          </div>

          {/* 右侧标签页和内容 */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* 标签页 */}
            <div className="flex border-b border-gray-300 mb-6">
              {["IM平台", "设备", "员工"].map((tab) => (
                <button
                  key={tab}
                  className={`px-6 py-3 -mb-px border-b-4 font-semibold text-lg transition-colors duration-200 ${
                    activeTab === tab
                      ? "border-blue-600 text-blue-700"
                      : "border-transparent text-gray-500 hover:text-blue-700"
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
              <button className="ml-auto border border-gray-400 px-3 py-1 rounded-md hover:bg-gray-100 text-xs font-semibold transition-colors duration-200 max-h-10 overflow-hidden">
                绑定新设备
              </button>
            </div>

            {/* 标签内容 */}
            {activeTab === "设备" && (
              <div className="flex-1 overflow-auto flex flex-col">
                <div className="flex justify-between items-center mb-5 px-2">
                  <div className="font-semibold text-2xl text-gray-800">
                    {devices[0].name}
                  </div>
                  <div className="space-x-4">
                    <button className="border border-gray-400 px-5 py-2 rounded-md hover:bg-gray-100 text-sm font-semibold transition-colors duration-200">
                      详情
                    </button>
                    <button className="bg-red-600 text-white px-5 py-2 rounded-md hover:bg-red-700 text-sm font-semibold transition-colors duration-200">
                      解绑设备
                    </button>
                  </div>
                </div>

                <table className="w-full border border-gray-300 text-sm text-left text-gray-700 rounded-md overflow-hidden">
                  <thead className="bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        序号
                      </th>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        通道
                      </th>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        通讯协议(绑定设备)
                      </th>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        串口号
                      </th>
                      <th className="p-3 text-gray-700 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices[0].channels.map((ch) => (
                      <tr key={ch.seq} className="border-t border-gray-300">
                        <td className="border-r border-gray-300 p-3">
                          {ch.seq}
                        </td>
                        <td className="border-r border-gray-300 p-3">
                          {ch.channel}
                        </td>
                        <td className="border-r border-gray-300 p-3">
                          <select className="border rounded px-3 py-2 w-full text-sm">
                            <option value="">{ch.protocol || "请选择"}</option>
                            {/* 这里可以添加更多选项 */}
                          </select>
                        </td>
                        <td className="border-r border-gray-300 p-3">
                          <input
                            type="text"
                            className="border rounded px-3 py-2 w-full text-sm"
                            placeholder="串口号：如COM2"
                            defaultValue={ch.port}
                          />
                        </td>
                        <td className="p-3">
                          <button className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 text-sm font-semibold transition-colors duration-200">
                            设置
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "员工" && (
              <div className="flex-1 overflow-auto flex flex-col">
                <div className="flex justify-between items-center mb-4 px-2">
                  <div className="font-semibold text-xl text-gray-800">
                    员工列表
                  </div>
                  <button className="border border-gray-400 px-4 py-1 rounded-md hover:bg-gray-100 text-sm font-semibold transition-colors duration-200">
                    新增
                  </button>
                </div>
                <table className="w-full border border-gray-300 text-sm text-left text-gray-700 rounded-md overflow-hidden">
                  <thead className="bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        手机号
                      </th>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        姓名
                      </th>
                      <th className="border-r border-gray-300 p-3 text-gray-700 font-semibold">
                        角色
                      </th>
                      <th className="p-3 text-gray-700 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 模拟员工数据 */}
                    <tr className="border-t border-gray-300">
                      <td className="border-r border-gray-300 p-3">
                        15957293673
                      </td>
                      <td className="border-r border-gray-300 p-3">李诗颖</td>
                      <td className="border-r border-gray-300 p-3">管理员</td>
                      <td className="p-3">
                        <button
                          className="bg-red-600 text-white px-4 py-1 rounded-md hover:bg-red-700 text-sm font-semibold transition-colors duration-200"
                          onClick={() => {
                            if (window.confirm("确定要删除该员工吗？")) {
                              // 调用删除接口，示例使用 fetch
                              fetch(`/store/employee/${15957293673}`, {
                                method: "DELETE",
                              })
                                .then((res) => {
                                  if (res.ok) {
                                    alert("删除成功");
                                    // 这里可以添加刷新列表逻辑
                                  } else {
                                    alert("删除失败");
                                  }
                                })
                                .catch(() => {
                                  alert("删除失败");
                                });
                            }
                          }}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                    <tr className="border-t border-gray-300">
                      <td className="border-r border-gray-300 p-3">
                        17858760039
                      </td>
                      <td className="border-r border-gray-300 p-3">李诗颖</td>
                      <td className="border-r border-gray-300 p-3">管理员</td>
                      <td className="p-3">
                        <button className="bg-red-600 text-white px-4 py-1 rounded-md hover:bg-red-700 text-sm font-semibold transition-colors duration-200">
                          删除
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
            {activeTab !== "设备" && activeTab !== "员工" && (
              <div className="text-gray-400 text-center py-16 text-lg font-semibold italic select-none">
                {activeTab} 内容待实现
              </div>
            )}
          </div>
        </div>

        {/* 底部关闭按钮 */}
        <div className="mt-4 flex justify-end w-full">
          <button
            className="bg-gray-300 px-8 py-3 rounded-md hover:bg-gray-400 text-base font-semibold transition-colors duration-200"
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
