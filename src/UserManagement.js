import React, { useState } from "react";
import AddUserModal from "./components/AddUserModal";

const UserManagement = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const handleAddUser = () => {
    const now = new Date();
    const formattedTime = now.toISOString().slice(0, 19).replace("T", " ");
    setUsers([{ ...form, time: formattedTime }, ...users]);
    setModalOpen(false);
  };

  const [users] = useState([
    { name: "齐", phone: "18601204061", time: "2021-11-07 08:57:18" },
    { name: "丛日旭", phone: "18611349995", time: "2021-11-24 09:08:16" },
    { name: "何堂均", phone: "13811944844", time: "2021-11-07 08:57:04" },
    { name: "王文锋", phone: "13515885390", time: "2024-02-21 14:19:13" },
    { name: "梅涛涛", phone: "15657658856", time: "2023-07-14 14:07:37" },
    { name: "Q", phone: "15395746007", time: "" },
    { name: "龚", phone: "13567907887", time: "" },
  ]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">平台用户</h1>

      <div className="flex justify-end mb-4">
        <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          添加
        </button>
      </div>

      <div className="bg-white shadow rounded p-4 overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">姓名</th>
              <th className="p-2">手机号</th>
              <th className="p-2">创建时间</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">{user.name}</td>
                <td className="p-2">{user.phone}</td>
                <td className="p-2">{user.time}</td>
                <td className="p-2">
                  <button className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页静态模拟 */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2">
        <button className="px-2 border rounded">&lt;</button>
        <button className="px-3 border rounded bg-blue-100 text-blue-600">
          1
        </button>
        <button className="px-2 border rounded">&gt;</button>
      </div>
      <AddUserModal
        isOpen={modalOpen}
        form={form}
        setForm={setForm}
        onClose={() => setModalOpen(false)}
        onSave={handleAddUser}
      />
    </div>
  );
};

export default UserManagement;
