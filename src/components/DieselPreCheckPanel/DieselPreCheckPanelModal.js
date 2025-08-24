import React from "react";

/**
 * 其他命令弹窗
 * @param {Object} props
 * @param {Function} props.resetAll
 * @param {Function} props.navigate
 * @param {Function} props.setModalStatus
 * @param {string} props.detectionType
 */
const DieselPreCheckPanelModal = ({
  resetAll,
  navigate,
  setModalStatus,
  detectionType,
}) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">收到其他命令</h2>
        <p className="mb-6 text-gray-700">
          检测到串口返回了未预期的命令。请检查设备连接或重试操作。
        </p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => {
              resetAll();
              navigate("/inspection-list");
            }}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-gray-600 transition duration-300"
          >
            返回
          </button>
          <button
            onClick={() => {
              setModalStatus(false);
            }}
            className="px-6 py-2 bg-gray-400 text-white rounded hover:bg-gray-600 transition duration-300"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default DieselPreCheckPanelModal;
