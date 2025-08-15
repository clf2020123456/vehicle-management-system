import React from "react";

/**
 * 仪器正在预热面板
 * @param {Object} props
 * @param {Function} props.onBack 点击返回按钮的回调
 * @param {Function} props.onCalibrate 点击校准按钮的回调
 */
const DieselPreheatingPanel = ({ onBack, onCalibrate }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center p-6">
      <h3 className="text-xl font-bold mb-4 text-white">正在预热</h3>
      <div className="whitespace-pre-line text-white text-base leading-relaxed">
        仪器正在预热中，请稍后尝试
      </div>
      <div className="flex space-x-4 justify-center mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-gray-600 transition duration-300"
        >
          返回
        </button>
        <button
          onClick={onCalibrate}
          className="px-6 py-2 bg-gradient-to-br from-[#4FD1C5] to-[#319795] text-white rounded hover:bg-white transition duration-300"
        >
          校准
        </button>
      </div>
    </div>
  );
};

export default DieselPreheatingPanel;
