import React, { useState } from "react";

const plateOptions = [
  { label: "请选择车牌", value: "" },
  { label: "粤A12345", value: "粤A12345" },
  { label: "沪B67890", value: "沪B67890" },
  { label: "京C88888", value: "京C88888" },
  { label: "浙D00001", value: "浙D00001" },
];

const defaultFields = {
  plate: "",
  vin: "",
  engine: "",
  model: "",
  year: "",
  mileage: "",
  energy: "",
  drive: "",
};

const dieselSteps = [
  { code: "1", stage: "提示吹拂重踩油门三次", tip: "🔊「请重复踩油门三次」" },
  { code: "2", stage: "插入采样探头", tip: "🔊「请插入采样探头并确认」" },
  {
    code: "3",
    stage: "采样探头确认后倒计时",
    tip: "🔊「采样探头确认成功，准备中，请稍候」",
  },
  {
    code: "4",
    stage: "第一次检测开始",
    tip: "🔊「第一次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "5", stage: "第一次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "6",
    stage: "第一次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "7",
    stage: "第二次检测开始",
    tip: "🔊「第二次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "8", stage: "第二次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "9",
    stage: "第二次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "10",
    stage: "第三次检测开始",
    tip: "🔊「第三次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "11", stage: "第三次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "12",
    stage: "第三次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "13",
    stage: "检测结果播报",
    tip: "🔊「柴油车检测完成，排放数据已生成，请查看报告」",
  },
];

const InspectionList = () => {
  const [selectedTab, setSelectedTab] = useState("before");
  const [selectedPlate, setSelectedPlate] = useState("");
  const [fieldsBefore, setFieldsBefore] = useState({ ...defaultFields });
  const [fieldsAfter, setFieldsAfter] = useState({ ...defaultFields });

  // modal 状态
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const handleTabChange = (tab) => setSelectedTab(tab);

  const handlePlateChange = (e) => {
    setSelectedPlate(e.target.value);
    setFieldsBefore((prev) => ({ ...prev, plate: e.target.value }));
    setFieldsAfter((prev) => ({ ...prev, plate: e.target.value }));
  };

  const handleFieldChange = (tab, field, value) => {
    if (tab === "before") {
      setFieldsBefore((prev) => ({ ...prev, [field]: value }));
    } else {
      setFieldsAfter((prev) => ({ ...prev, [field]: value }));
    }
  };

  const renderFields = (fields, tab) => (
    <div className="space-y-4">
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车牌号：</label>
        <input
          type="text"
          value={fields.plate}
          readOnly
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">VIN：</label>
        <input
          type="text"
          value={fields.vin}
          onChange={(e) => handleFieldChange(tab, "vin", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">发动机号：</label>
        <input
          type="text"
          value={fields.engine}
          onChange={(e) => handleFieldChange(tab, "engine", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车型：</label>
        <input
          type="text"
          value={fields.model}
          onChange={(e) => handleFieldChange(tab, "model", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">年份：</label>
        <input
          type="text"
          value={fields.year}
          onChange={(e) => handleFieldChange(tab, "year", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">行驶里程：</label>
        <input
          type="text"
          value={fields.mileage}
          onChange={(e) => handleFieldChange(tab, "mileage", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">能源类型：</label>
        <div className="flex space-x-8">
          <label className="flex items-center">
            <input
              type="radio"
              name={`energy-${tab}`}
              value="柴油车"
              checked={fields.energy === "柴油车"}
              onChange={() => handleFieldChange(tab, "energy", "柴油车")}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-gray-700">柴油车</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name={`energy-${tab}`}
              value="汽油车"
              checked={fields.energy === "汽油车"}
              onChange={() => handleFieldChange(tab, "energy", "汽油车")}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-gray-700">汽油车</span>
          </label>
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">驱动类型：</label>
        <input
          type="text"
          value={fields.drive}
          onChange={(e) => handleFieldChange(tab, "drive", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>
      {/* 内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-md rounded-lg p-10 w-[480px]">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-8">
            检测信息
          </h2>
          {/* 选择车牌 */}
          <div className="mb-6 flex flex-row items-center justify-center space-x-4">
            <label
              className="text-gray-700 text-base font-medium"
              htmlFor="plate-select"
              style={{ whiteSpace: "nowrap" }}
            >
              选择车牌
            </label>
            <select
              id="plate-select"
              value={selectedPlate}
              onChange={handlePlateChange}
              className="w-60 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {plateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {/* tab 切换 */}
          <div className="flex justify-center mb-6">
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ${
                selectedTab === "before"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("before")}
            >
              治理前检测
            </button>
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ml-2 ${
                selectedTab === "after"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("after")}
            >
              治理后检测
            </button>
          </div>
          {/* tab 内容 */}
          <div className="bg-gray-50 border border-gray-200 rounded-b-lg p-6">
            {selectedTab === "before"
              ? renderFields(fieldsBefore, "before")
              : renderFields(fieldsAfter, "after")}
          </div>
          {/* 操作按钮 */}
          <div className="flex justify-between mt-8">
            <button
              onClick={() =>
                window.history.length > 1
                  ? window.history.back()
                  : (window.location.href = "/")
              }
              className="px-8 py-3 bg-white border border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200"
            >
              返回
            </button>
            <button
              onClick={() => {
                if (
                  (selectedTab === "before" &&
                    fieldsBefore.energy === "柴油车") ||
                  (selectedTab === "after" && fieldsAfter.energy === "柴油车")
                ) {
                  setShowModal(true);
                  setCurrentStep(0);
                } else {
                  // 其他能源类型可在此扩展
                }
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200"
            >
              开始检测
            </button>
          </div>
        </div>
      </div>
      {/* 检测步骤 Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative">
            <h3 className="text-xl font-bold mb-4 text-center">
              柴油车检测步骤
            </h3>
            <table className="w-full mb-6 border">
              <thead>
                <tr>
                  <th className="border px-2 py-1">步骤编号</th>
                  <th className="border px-2 py-1">操作阶段</th>
                  <th className="border px-2 py-1">语音提示内容</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-2 py-1 text-center">
                    {dieselSteps[currentStep].code}
                  </td>
                  <td className="border px-2 py-1">
                    {dieselSteps[currentStep].stage}
                  </td>
                  <td className="border px-2 py-1">
                    {dieselSteps[currentStep].tip}
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="flex justify-between">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                关闭
              </button>
              {currentStep < dieselSteps.length - 1 ? (
                <button
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  下一步
                </button>
              ) : (
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  完成
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectionList;
