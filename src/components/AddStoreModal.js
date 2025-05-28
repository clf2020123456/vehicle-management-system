import React, { useState } from "react";

const AddStoreModal = ({ isOpen, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: "",
    type: "门店", // 默认值，避免 type 为空
    province: "",
    city: "",
    district: "",
    representative: "",
    registerAddress: "",
    officeAddress: "",
    phone: "",
    latitude: "",
    longitude: "",
    creditCode: "",
    idCard: "",
    note: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const requiredFields = [
      "name",
      "type",
      "province",
      "city",
      "district",
      "representative",
      "registerAddress",
      "officeAddress",
      "phone",
      "creditCode",
      "idCard",
    ];

    const missingFields = requiredFields.filter(
      (field) => !form[field]?.trim()
    );
    if (missingFields.length > 0) {
      alert("请填写所有必填项");
      return;
    }

    onSave(form);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white w-[600px] max-h-[90vh] overflow-y-auto p-6 rounded shadow-lg">
        <h2 className="text-xl font-bold mb-4">添加门店</h2>

        <div className="space-y-4">
          <Field
            label="门店名称"
            name="name"
            required
            value={form.name}
            onChange={handleChange}
          />
          <Field
            label="类型"
            name="type"
            required
            value={form.type}
            onChange={handleChange}
            select
            options={["平台", "门店", "级代理商"]}
          />
          <Field
            label="省份"
            name="province"
            required
            value={form.province}
            onChange={handleChange}
          />
          <Field
            label="城市"
            name="city"
            required
            value={form.city}
            onChange={handleChange}
          />
          <Field
            label="区域"
            name="district"
            required
            value={form.district}
            onChange={handleChange}
          />
          <Field
            label="法人代表"
            name="representative"
            required
            value={form.representative}
            onChange={handleChange}
          />
          <Field
            label="注册地址"
            name="registerAddress"
            required
            value={form.registerAddress}
            onChange={handleChange}
          />
          <Field
            label="办公地址"
            name="officeAddress"
            required
            value={form.officeAddress}
            onChange={handleChange}
          />
          <Field
            label="业户电话"
            name="phone"
            required
            value={form.phone}
            onChange={handleChange}
          />
          <Field
            label="经度"
            name="longitude"
            value={form.longitude}
            onChange={handleChange}
          />
          <Field
            label="纬度"
            name="latitude"
            value={form.latitude}
            onChange={handleChange}
          />
          <Field
            label="统一社会信用代码"
            name="creditCode"
            required
            value={form.creditCode}
            onChange={handleChange}
          />
          <Field
            label="法人身份证号"
            name="idCard"
            required
            value={form.idCard}
            onChange={handleChange}
          />
          <Field
            label="备注"
            name="note"
            textarea
            value={form.note}
            onChange={handleChange}
          />
        </div>

        <div className="flex justify-end mt-6">
          <button
            className="mr-3 px-4 py-2 bg-gray-200 rounded"
            onClick={onClose}
          >
            取消
          </button>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={handleSave}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

const Field = ({
  label,
  name,
  value,
  onChange,
  required,
  textarea,
  select,
  options = [],
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {required && <span className="text-red-500 mr-1">*</span>}
      {label}
    </label>
    {textarea ? (
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={3}
        className="w-full border px-3 py-2 rounded"
      />
    ) : select ? (
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border px-3 py-2 rounded"
      >
        <option value="">请选择</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : (
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border px-3 py-2 rounded"
      />
    )}
  </div>
);

export default AddStoreModal;
