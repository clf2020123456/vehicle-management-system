import React, { useState, useEffect } from "react";

const StoreDetailModal = ({ isOpen, onClose, store }) => {
  const [activeTab, setActiveTab] = useState("设备");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showBindDevice, setShowBindDevice] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    phone: "",
    name: "",
    role: "",
  });
  // 新设备表单
  const [newDevice, setNewDevice] = useState({
    name: "",
    protocol: "",
    port: "",
  });

  // 串口列表状态
  const [serialPorts, setSerialPorts] = useState([]);

  // 设备列表（本地模拟，实际可用API）
  const [devices, setDevices] = useState([
    {
      id: 1,
      name: "汽油尾气治理机(SN:YZH-E0607)",
      channels: [
        { seq: 1, channel: "通道1", protocol: "浙大鸣泉MQW-511", port: "COM1" },
        { seq: 2, channel: "通道2", protocol: "", port: "" },
      ],
    },
  ]);

  const [employees, setEmployees] = useState([
    { id: 1, phone: "15957293673", name: "李诗颖", role: "管理员" },
    { id: 2, phone: "17858760039", name: "李诗颖", role: "管理员" },
  ]);

  // 组件加载时获取已授权的串口列表
  useEffect(() => {
    if (navigator.serial) {
      navigator.serial.getPorts().then((ports) => {
        setSerialPorts(ports);
      });
    }
  }, []);

  if (!isOpen || !store) return null;

  const handleDeleteEmployee = (id) => {
    if (window.confirm("确定要删除该员工吗？")) {
      // 调用删除接口，示例使用 fetch
      fetch(`/store/employee/${id}`, {
        method: "DELETE",
      })
        .then((res) => {
          if (res.ok) {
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

  const handleAddEmployee = () => {
    const newId =
      employees.length > 0 ? Math.max(...employees.map((e) => e.id)) + 1 : 1;
    const employeeToAdd = { id: newId, ...newEmployee };
    setEmployees((prev) => [...prev, employeeToAdd]);
    setNewEmployee({ phone: "", name: "", role: "" });
    setShowAddEmployee(false);
  };

  // 请求用户选择新串口
  const requestNewPort = async () => {
    if (!navigator.serial) {
      alert("您的浏览器不支持 Web Serial API，无法获取串口。");
      return;
    }
    try {
      const port = await navigator.serial.requestPort();
      setSerialPorts((prev) => [...prev, port]);
    } catch (error) {
      alert("请求串口失败：" + error.message);
    }
  };

  // 获取串口的名称或路径作为显示文本
  const getPortName = (port) => {
    if (port.getInfo) {
      const info = port.getInfo();
      return `VID:${info.usbVendorId || "?"} PID:${info.usbProductId || "?"}`;
    }
    return "未知串口";
  };

  // 新设备提交处理
  const handleBindDevice = (e) => {
    e.preventDefault();
    if (!newDevice.name || !newDevice.protocol || !newDevice.port) {
      alert("请填写完整信息");
      return;
    }
    const newId =
      devices.length > 0 ? Math.max(...devices.map((d) => d.id)) + 1 : 1;
    const deviceToAdd = {
      id: newId,
      name: newDevice.name,
      channels: [
        {
          seq: 1,
          channel: "通道1",
          protocol: newDevice.protocol,
          port: newDevice.port,
        },
      ],
    };
    setDevices((prev) => [...prev, deviceToAdd]);
    setNewDevice({ name: "", protocol: "", port: "" });
    setShowBindDevice(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-auto p-4">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto flex flex-col gap-6">
        <h2 className="text-3xl font-bold mb-4 w-full text-center text-gray-800">
          门店详情
        </h2>

        <div className="flex gap-6 flex-1 min-h-0">
          {/* 左侧基础资料 */}
          <div className="rounded-lg w-1/3 overflow-auto">
            <div className="border border-gray-300 font-semibold mb-3 text-lg text-gray-700 px-4 py-2 border-b border-gray-300 rounded-t-lg bg-gradient-to-r from-blue-100 to-blue-50">
              基础资料
            </div>
            <div className="border border-gray-300 text-sm text-gray-800 px-6 py-5 space-y-5 bg-white rounded-b-lg">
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
              {["设备", "员工"].map((tab) => (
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
              <button
                className="ml-auto border border-gray-400 px-3 py-1 rounded-md hover:bg-gray-100 text-xs font-semibold transition-colors duration-200 max-h-10 overflow-hidden"
                onClick={() => setShowBindDevice(true)}
              >
                绑定新设备
              </button>
              <button
                className="border border-gray-400 px-3 py-1 rounded-md hover:bg-gray-100 text-xs font-semibold transition-colors duration-200 max-h-10 overflow-hidden ml-2"
                onClick={requestNewPort}
              >
                选择新串口
              </button>
            </div>

            {/* 设备标签内容 */}
            {activeTab === "设备" && (
              <div className="flex-1 overflow-auto flex flex-col">
                {devices.map((device) => (
                  <div key={device.id}>
                    <div className="flex justify-between items-center mb-5 px-2">
                      <div className="font-semibold text-2xl text-gray-800">
                        {device.name}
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
                    <table className="w-full border border-gray-300 text-sm text-left text-gray-700 rounded-md overflow-hidden mb-8">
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
                          <th className="p-3 text-gray-700 font-semibold">
                            操作
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {device.channels.map((ch) => (
                          <tr key={ch.seq} className="border-t border-gray-300">
                            <td className="border-r border-gray-300 p-3">
                              {ch.seq}
                            </td>
                            <td className="border-r border-gray-300 p-3">
                              {ch.channel}
                            </td>
                            <td className="border-r border-gray-300 p-3">
                              <select
                                className="border rounded px-3 py-2 w-full text-sm"
                                defaultValue={ch.protocol}
                              >
                                <option value="">
                                  {ch.protocol || "请选择"}
                                </option>
                              </select>
                            </td>
                            <td className="border-r border-gray-300 p-3">
                              <select
                                className="border rounded px-3 py-2 w-full text-sm"
                                defaultValue={ch.port}
                              >
                                <option value="">
                                  {ch.port || "请选择串口"}
                                </option>
                                {serialPorts.map((port, index) => (
                                  <option key={index} value={getPortName(port)}>
                                    {getPortName(port)}
                                  </option>
                                ))}
                              </select>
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
                ))}
              </div>
            )}

            {/* 员工标签内容 */}
            {activeTab === "员工" && (
              <div className="flex-1 overflow-auto flex flex-col">
                <div className="flex justify-between items-center mb-4 px-2">
                  <div className="font-semibold text-xl text-gray-800">
                    员工列表
                  </div>
                  <button
                    className="border border-gray-400 px-4 py-1 rounded-md hover:bg-gray-100 text-sm font-semibold transition-colors duration-200"
                    onClick={() => setShowAddEmployee(true)}
                  >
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
                    {employees.map((emp) => (
                      <tr key={emp.id} className="border-t border-gray-300">
                        <td className="border-r border-gray-300 p-3">
                          {emp.phone}
                        </td>
                        <td className="border-r border-gray-300 p-3">
                          {emp.name}
                        </td>
                        <td className="border-r border-gray-300 p-3">
                          {emp.role}
                        </td>
                        <td className="p-3">
                          <button
                            className="bg-red-600 text-white px-4 py-1 rounded-md hover:bg-red-700 text-sm font-semibold transition-colors duration-200"
                            onClick={() => {
                              if (window.confirm("确定要删除该员工吗？")) {
                                fetch(`/store/employee/${emp.id}`, {
                                  method: "DELETE",
                                })
                                  .then((res) => {
                                    if (res.ok) {
                                      alert("删除成功");
                                      setEmployees((prev) =>
                                        prev.filter((e) => e.id !== emp.id)
                                      );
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
                    ))}
                  </tbody>
                </table>

                {/* 新增员工弹窗 */}
                {showAddEmployee && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-96">
                      <h3 className="text-xl font-semibold mb-4">新增员工</h3>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAddEmployee();
                        }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block mb-1 font-semibold">
                            手机号
                          </label>
                          <input
                            type="text"
                            value={newEmployee.phone}
                            onChange={(e) =>
                              setNewEmployee({
                                ...newEmployee,
                                phone: e.target.value,
                              })
                            }
                            className="w-full border rounded px-3 py-2"
                            placeholder="请输入手机号"
                            required
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-semibold">
                            姓名
                          </label>
                          <input
                            type="text"
                            value={newEmployee.name}
                            onChange={(e) =>
                              setNewEmployee({
                                ...newEmployee,
                                name: e.target.value,
                              })
                            }
                            className="w-full border rounded px-3 py-2"
                            placeholder="请输入姓名"
                            required
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-semibold">
                            角色
                          </label>
                          <select
                            value={newEmployee.role}
                            onChange={(e) =>
                              setNewEmployee({
                                ...newEmployee,
                                role: e.target.value,
                              })
                            }
                            className="w-full border rounded px-3 py-2"
                            required
                          >
                            <option value="">请选择类型</option>
                            <option value="普通用户">普通用户</option>
                            <option value="管理员">管理员</option>
                          </select>
                        </div>
                        <div className="flex justify-end space-x-4 mt-6">
                          <button
                            type="button"
                            className="px-4 py-2 rounded border hover:bg-gray-100"
                            onClick={() => setShowAddEmployee(false)}
                          >
                            取消
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                          >
                            保存
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab !== "设备" && activeTab !== "员工" && (
              <div className="text-gray-400 text-center py-16 text-lg font-semibold italic select-none">
                {activeTab} 内容待实现
              </div>
            )}
          </div>
        </div>

        {/* 绑定新设备弹窗 */}
        {showBindDevice && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white p-6 rounded-lg shadow-xl w-96">
              <h3 className="text-xl font-semibold mb-4">绑定新设备</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    !newDevice.name ||
                    !newDevice.protocol ||
                    !newDevice.port ||
                    (newDevice.deviceType === "非工控机" &&
                      !newDevice.serialNumber)
                  ) {
                    alert("请填写完整信息");
                    return;
                  }
                  // 绑定逻辑不变
                  const newId =
                    devices.length > 0
                      ? Math.max(...devices.map((d) => d.id)) + 1
                      : 1;
                  const deviceToAdd = {
                    id: newId,
                    name: newDevice.name,
                    channels: [
                      {
                        seq: 1,
                        channel: "通道1",
                        protocol: newDevice.protocol,
                        port: newDevice.port,
                        serialNumber:
                          newDevice.deviceType === "非工控机"
                            ? newDevice.serialNumber
                            : undefined,
                        deviceType: newDevice.deviceType,
                      },
                    ],
                  };
                  setDevices((prev) => [...prev, deviceToAdd]);
                  setNewDevice({
                    name: "",
                    protocol: "",
                    port: "",
                    deviceType: "工控机",
                    serialNumber: "",
                  });
                  setShowBindDevice(false);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block mb-1 font-semibold">设备类型</label>
                  <div className="flex gap-4">
                    <label>
                      <input
                        type="radio"
                        name="deviceType"
                        value="工控机"
                        checked={newDevice.deviceType !== "非工控机"}
                        onChange={() =>
                          setNewDevice((prev) => ({
                            ...prev,
                            deviceType: "工控机",
                          }))
                        }
                      />
                      <span className="ml-2">工控机版本</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="deviceType"
                        value="非工控机"
                        checked={newDevice.deviceType === "非工控机"}
                        onChange={() =>
                          setNewDevice((prev) => ({
                            ...prev,
                            deviceType: "非工控机",
                          }))
                        }
                      />
                      <span className="ml-2">非工控机版本</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block mb-1 font-semibold">设备名称</label>
                  <input
                    type="text"
                    value={newDevice.name}
                    onChange={(e) =>
                      setNewDevice({ ...newDevice, name: e.target.value })
                    }
                    className="w-full border rounded px-3 py-2"
                    placeholder="如：汽油尾气治理机"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold">通讯协议</label>
                  <input
                    type="text"
                    value={newDevice.protocol}
                    onChange={(e) =>
                      setNewDevice({ ...newDevice, protocol: e.target.value })
                    }
                    className="w-full border rounded px-3 py-2"
                    placeholder="如：浙大鸣泉MQW-511"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold">绑定串口</label>
                  <select
                    value={newDevice.port}
                    onChange={(e) =>
                      setNewDevice({ ...newDevice, port: e.target.value })
                    }
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="">请选择串口</option>
                    {serialPorts.map((port, index) => (
                      <option key={index} value={getPortName(port)}>
                        {getPortName(port)}
                      </option>
                    ))}
                  </select>
                </div>
                {/* 非工控机才出现 */}
                {newDevice.deviceType === "非工控机" && (
                  <div>
                    <label className="block mb-1 font-semibold">
                      设备序列号
                    </label>
                    <input
                      type="text"
                      value={newDevice.serialNumber || ""}
                      onChange={(e) =>
                        setNewDevice({
                          ...newDevice,
                          serialNumber: e.target.value,
                        })
                      }
                      className="w-full border rounded px-3 py-2"
                      placeholder="请输入设备序列号"
                      required
                    />
                  </div>
                )}
                <div className="flex justify-end space-x-4 mt-6">
                  <button
                    type="button"
                    className="px-4 py-2 rounded border hover:bg-gray-100"
                    onClick={() => setShowBindDevice(false)}
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                  >
                    绑定
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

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
