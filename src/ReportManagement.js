import React, { useState } from "react";
import ReportTypeModal from "./components/ReportTypeModal";

const ReportManagement = () => {
  const [searchText, setSearchText] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    menu: "",
    visible: "显示",
  });

  const reports = [
    { id: 1, name: "企业报表", menu: "企业报表", visible: "显示" },
    { id: 2, name: "DPF报表", menu: "DPF报表", visible: "显示" },
    { id: 3, name: "商城报表", menu: "商城报表", visible: "显示" },
    { id: 4, name: "车型车系", menu: "车型车系", visible: "显示" },
  ];

  const handleSearch = () => {
    console.log("查询类型：", searchText);
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">报表类型管理</h1>

      {/* 查询栏 */}
      <div className="bg-white p-4 shadow rounded mb-4 flex items-center space-x-4">
        <label className="text-sm text-gray-700">类型名称:</label>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="请输入类型名称"
          className="border px-3 py-2 rounded w-64"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          查询
        </button>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => {
            setForm({ name: "", menu: "", visible: "显示" }); // 清空表单
            setEditModalOpen(true); // 打开弹窗
          }}
        >
          + 新建
        </button>
      </div>

      {/* 表格 */}
      <div className="bg-white shadow rounded p-4 overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">类型ID</th>
              <th className="p-2">类型名称</th>
              <th className="p-2">菜单名称</th>
              <th className="p-2">菜单显示</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-2">{item.id}</td>
                <td className="p-2">{item.name}</td>
                <td className="p-2">{item.menu}</td>
                <td className="p-2">{item.visible}</td>
                <td className="p-2 text-blue-600 space-x-2">
                  <button
                    className="hover:underline"
                    onClick={() => {
                      setForm(item);
                      setEditModalOpen(true);
                    }}
                  >
                    编辑
                  </button>
                  <button className="hover:underline text-red-500">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2">
        <button className="px-2 border rounded">&lt;</button>
        <button className="px-3 border rounded bg-blue-100 text-blue-600">
          1
        </button>
        <button className="px-2 border rounded">&gt;</button>
      </div>
      <ReportTypeModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        form={form}
        setForm={setForm}
        onSave={() => {
          console.log("保存的数据：", form);
          setEditModalOpen(false);
        }}
      />
    </div>
  );
};

export default ReportManagement;
