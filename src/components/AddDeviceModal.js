import React, { useState, useEffect } from "react";
import apiBase from "../env/apiBase";

const AddDeviceModal = ({ isOpen, onClose, onSave }) => {
  const [deviceNumber, setDeviceNumber] = useState("");
  const [serialPorts, setSerialPorts] = useState([]);
  const [selectedPort, setSelectedPort] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [deviceBrand, setDeviceBrand] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isValid = deviceNumber && selectedPort;

  useEffect(() => {
    if (!isOpen) {
      setDeviceNumber("");
      setSelectedPort("");
      setDeviceName("");
      setDeviceBrand("");
      setErrorMessage("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    const newDevice = {
      type: "通信模块",
      id: deviceNumber,
      name: deviceName,
      brand: deviceBrand,
      channelCount: selectedPort,
      time: new Date().toISOString().slice(0, 19).replace("T", " "),
    };
    try {
      const response = await apiBase.post("/api/devices", newDevice);
      const result = response.data;
      if (response.status === 200 && result.success) {
        onSave(newDevice);
        onClose();
      } else {
        setErrorMessage(result.message || "设备添加失败");
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("网络错误，设备添加失败");
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">添加设备</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">
              * 设备类型：
            </label>
            <input
              type="text"
              value="通信模块"
              disabled
              className="mt-1 w-full px-3 py-2 border rounded bg-gray-100"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              * 设备号：
            </label>
            <input
              type="text"
              value={deviceNumber}
              onChange={(e) => setDeviceNumber(e.target.value)}
              placeholder="请输入设备号"
              className="mt-1 w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              * 串口号：
            </label>
            <select
              value={selectedPort}
              onChange={(e) => setSelectedPort(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded"
            >
              <option value="">请选择串口号</option>
              {serialPorts.length === 0 && (
                <option disabled>无可用串口，请先连接设备</option>
              )}
              {serialPorts.map((port, index) => (
                <option key={index} value={port.getInfo().usbVendorId || port}>
                  {port.getInfo().usbVendorId
                    ? `USB设备 - VID: ${port.getInfo().usbVendorId}, PID: ${
                        port.getInfo().usbProductId
                      }`
                    : port.toString()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              设备名称：
            </label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="请输入设备名称"
              className="mt-1 w-full px-3 py-2 border rounded"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              设备品牌：
            </label>
            <input
              type="text"
              value={deviceBrand}
              onChange={(e) => setDeviceBrand(e.target.value)}
              placeholder="请输入设备品牌"
              className="mt-1 w-full px-3 py-2 border rounded"
            />
          </div>
          {errorMessage && (
            <div className="text-red-500 text-sm mt-2">{errorMessage}</div>
          )}
        </div>

        <div className="mt-6 flex justify-end space-x-2">
          <button
            className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
            onClick={onClose}
          >
            取消
          </button>
          <button
            disabled={!isValid}
            className={`px-4 py-2 rounded text-white ${
              isValid
                ? "bg-blue-500 hover:bg-blue-600"
                : "bg-gray-400 cursor-not-allowed"
            }`}
            onClick={handleSave}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddDeviceModal;
