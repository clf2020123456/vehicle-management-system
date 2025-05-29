import React, { useState } from "react";

const DeviceDetailModal = ({ isOpen, onClose, device }) => {
  const [activeTab, setActiveTab] = useState("device");

  if (!isOpen || !device) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">设备：{device.id}</h2>
          <button
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-black"
          >
            关闭
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-6">
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold mb-2">设备基础信息</h3>
            <div className="text-sm space-y-1">
              <div>名称：{device.name}</div>
              <div>类型：{device.type}</div>
              <div>品牌：{device.brand}</div>
              <div>创建时间：{device.time}</div>
            </div>
          </div>

          <div>
            {/* 删除无用的“设备”、“通道1”、“通道2”tab */}
            {/* <div className="border-b mb-2 flex space-x-4">
              {["device", "channel1", "channel2"].map((tab) => (
                <button
                  key={tab}
                  className={`pb-2 ${
                    activeTab === tab
                      ? "border-b-2 border-blue-500 text-blue-600 font-medium"
                      : "text-gray-600"
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "device"
                    ? "设备"
                    : tab === "channel1"
                    ? "通道1"
                    : "通道2"}
                </button>
              ))}
            </div>

            {activeTab === "device" && (
              <div className="text-sm space-y-2">
                <div>
                  服务器: tcp://post-cn-zvp2ag1fd0e.mqtt.aliyuncs.com:1883
                </div>
                <div>ClientID: GID_yzh@@@{device.id}</div>
                <div>
                  用户名: Signature|LTAI5tPpL43hg88WamjNNEurlpost-cn-zvp2ag1fd0e
                </div>
                <div>密码: LrzLQD1f4CLfZaZE64W+aw5ALvuc=</div>
                <div>订阅主题: yzh-device/{device.id}/cmd/+</div>
                <div>发布主题: yzh-device/{device.id}/data/+</div>
              </div>
            )}

            {activeTab === "channel1" && <div>通道1内容</div>}
            {activeTab === "channel2" && <div>通道2内容</div>} */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceDetailModal;
