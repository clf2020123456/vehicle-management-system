import React from "react";

const ReportTypeModal = ({ isOpen, onClose, form, setForm, onSave }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white w-[600px] p-6 rounded shadow-lg">
        <h2 className="text-xl font-bold mb-4">报表类型基本信息</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              * 类型名称：
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              * 菜单名称：
            </label>
            <input
              type="text"
              value={form.menu}
              onChange={(e) => setForm({ ...form, menu: e.target.value })}
              className="w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              * 菜单显示：
            </label>
            <label className="mr-4">
              <input
                type="radio"
                checked={form.visible === "显示"}
                onChange={() => setForm({ ...form, visible: "显示" })}
                className="mr-1"
              />
              显示
            </label>
            <label>
              <input
                type="radio"
                checked={form.visible === "不显示"}
                onChange={() => setForm({ ...form, visible: "不显示" })}
                className="mr-1"
              />
              不显示
            </label>
          </div>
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
            onClick={onSave}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportTypeModal;
