import React, { useState, useEffect } from "react";
import apiBase from "../env/apiBase";

const AddDeviceModal = ({ isOpen, onClose, onSave }) => {
  const [deviceNumber, setDeviceNumber] = useState("");
  const [serialPorts, setSerialPorts] = useState([]);
  const [selectedPortId, setSelectedPortId] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [deviceBrand, setDeviceBrand] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loadingPorts, setLoadingPorts] = useState(false);
  const getVIDPIDString = async (port) => {
    if (port.getInfo) {
      const info = await port.getInfo(); // ✅ 等待 Promise resolve
      const vid = info.usbVendorId?.toString(16).toUpperCase().padStart(4, "0");
      const pid = info.usbProductId
        ?.toString(16)
        .toUpperCase()
        .padStart(4, "0");
      return `VID:${vid || "----"} PID:${pid || "----"}`;
    }
    return "VID:---- PID:----";
  };

  useEffect(() => {
    if (isOpen) {
      // 打开modal时请求生成唯一设备号
      const fetchDeviceId = async () => {
        try {
          const response = await apiBase.get("/api/generate-device-id");
          if (response.data.success) {
            setDeviceNumber(response.data.deviceId);
          }
        } catch (error) {
          // console.error("获取设备号失败:", error);
        }
      };
      fetchDeviceId();

      // 强制请求串口权限，必须用户授权才能继续
      requestPortPermission();
    }
  }, [isOpen]);

  const requestPortPermission = async () => {
    setErrorMessage("");
    setLoadingPorts(true);
    try {
      if (!("serial" in navigator)) {
        setErrorMessage("当前浏览器不支持 Web Serial API");
        setLoadingPorts(false);
        return;
      }
      // 强制用户选择串口，必须授权
      const port = await navigator.serial.requestPort();
      setSerialPorts([port]);
      setSelectedPortId("port-0");
    } catch (error) {
      setErrorMessage("请授权串口访问权限以继续");
      setSerialPorts([]);
      setSelectedPortId("");
    }
    setLoadingPorts(false);
  };

  const handlePortChange = (e) => {
    setSelectedPortId(e.target.value);
  };

  const handleSaveNew = async () => {
    if (!selectedPortId) {
      setErrorMessage("请选择串口");
      return;
    }
    const selectedIndex = parseInt(selectedPortId.replace("port-", ""));
    const selectedPortObj = serialPorts[selectedIndex];
    const portName = await getVIDPIDString(selectedPortObj);
    const newDevice = {
      type: "通信模块",
      id: deviceNumber,
      name: deviceName,
      brand: deviceBrand,
      channelCount: selectedPortObj ? 1 : 0,
      portName: portName, // ✅ 用已解析的结果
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
      if (error.response?.data?.message) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("网络错误，设备添加失败");
      }
    }
  };

  const isValid = deviceNumber && selectedPortId;

  // 获取串口名称显示文本（优先显示路径）
  const getPortName = (port, index) => {
    console.log("getPortName called with port:", port);
    if (port.path) {
      return port.path;
    }
    if (port.getInfo) {
      const info = port.getInfo();
      const vid = info.usbVendorId ? `VID:${info.usbVendorId}` : "";
      const pid = info.usbProductId ? ` PID:${info.usbProductId}` : "";
      return `${vid}${pid}`.trim() || `串口 ${index + 1}`;
    }
    return `串口 ${index + 1}`;
  };

  useEffect(() => {
    if (!isOpen) {
      setDeviceNumber("");
      setSelectedPortId("");
      setDeviceName("");
      setDeviceBrand("");
      setErrorMessage("");
    }
  }, [isOpen]);

  // 删除 navigator.serial 相关代码，改为刷新后端串口列表
  // useEffect(() => {
  //   if (navigator.serial) {
  //     navigator.serial.getPorts().then((ports) => {
  //       setSerialPorts(ports);
  //     });
  //   }
  // }, []);

  const requestNewPort = async () => {
    // 重新请求串口权限，刷新串口列表
    await requestPortPermission();
  };

  const handleSave = async () => {
    const newDevice = {
      type: "通信模块",
      id: deviceNumber,
      name: deviceName,
      brand: deviceBrand,
      channelCount: "",
      time: new Date().toISOString().slice(0, 19).replace("T", " "),
    };

    const selectedIndex = parseInt(selectedPortId.replace("port-", ""));
    const selectedPortObj = serialPorts[selectedIndex];

    if (selectedPortObj) {
      newDevice.channelCount = getPortName(selectedPortObj, selectedIndex);
    }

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
      if (error.response?.data?.message) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("网络错误，设备添加失败");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">添加设备</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">
              设备类型：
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
              * 设备号(自动生成)：
            </label>
            <input
              type="text"
              value={deviceNumber}
              readOnly
              className="mt-1 w-full px-3 py-2 border rounded bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              * 串口号：
            </label>
            <select
              value={selectedPortId}
              onChange={(e) => setSelectedPortId(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded"
              disabled={loadingPorts}
            >
              <option value="">请选择串口号</option>
              {serialPorts.length === 0 && !loadingPorts && (
                <option disabled>无可用串口，请先连接设备</option>
              )}
              {serialPorts.map((port, index) => {
                const portId = `port-${index}`;
                return (
                  <option key={portId} value={portId}>
                    {getPortName(port, index)}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              onClick={requestNewPort}
              disabled={loadingPorts}
              className={`mt-2 px-3 py-1 rounded text-white ${
                loadingPorts
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
            >
              授权串口访问权限&选择串口
            </button>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              设备名称（建议包含公司名与设备名称）：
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
            <select
              value={deviceBrand}
              onChange={(e) => setDeviceBrand(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded"
            >
              <option value="">请选择设备品牌</option>
              <option value="OBD设备">OBD设备</option>
              <option value="氮氧设备">氮氧设备</option>
              <option value="明泉MQW-511">明泉MQW-511</option>
              <option value="明泉MQY-201">明泉MQY-201</option>
            </select>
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
            onClick={handleSaveNew}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddDeviceModal;
