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

const InspectionList = () => {
  const [selectedTab, setSelectedTab] = useState("before");
  const [selectedPlate, setSelectedPlate] = useState("");
  const [fieldsBefore, setFieldsBefore] = useState({ ...defaultFields });
  const [fieldsAfter, setFieldsAfter] = useState({ ...defaultFields });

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
                /* 这里可添加检测逻辑 */
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200"
            >
              开始检测
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InspectionList;
