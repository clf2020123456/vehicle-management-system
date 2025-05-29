import React, { useState, useEffect } from "react";
import axios from "axios";

const UserManagement = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/users");
        if (response.data.success) {
          // 后端返回的用户数据中没有time字段，前端可以不显示或自行处理
          setUsers(response.data.data);
        }
      } catch (error) {
        console.error("获取用户列表失败:", error);
      }
    };
    fetchUsers();
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "", // 新增 role 字段
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [searchText, setSearchText] = useState("");

  const handleAddOrEditUser = async () => {
    if (editingIndex !== null) {
      // 编辑用户，调用后端更新接口
      const userId = users[editingIndex]._id;
      try {
        await axios.put(`http://localhost:4000/api/users/${userId}`, {
          name: form.name,
          phone: form.phone,
          role: form.role, // 发送 role 字段
        });
        const updated = [...users];
        updated[editingIndex] = { ...updated[editingIndex], ...form };
        setUsers(updated);
      } catch (error) {
        console.error("更新用户失败:", error);
      }
    } else {
      // 新增用户，调用注册接口（这里简单调用后端注册接口，实际可根据需求调整）
      try {
        // 这里不传验证码，注册接口可能会失败，需后端支持无验证码注册或前端弹窗输入验证码
        if (form.password !== form.confirmPassword) {
          alert("两次输入的密码不一致");
          return;
        }
        await axios.post("http://localhost:4000/api/register", {
          name: form.name,
          phone: form.phone,
          password: form.password,
          code: "000000", // 临时验证码，实际应让用户输入
        });
        // 注册成功后重新拉取用户列表
        const response = await axios.get("http://localhost:4000/api/users");
        if (response.data.success) {
          setUsers(response.data.data);
        }
      } catch (error) {
        console.error("添加用户失败:", error);
      }
    }
    setModalOpen(false);
    setForm({
      name: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "",
    });
    setEditingIndex(null);
  };

  const handleDelete = async (index) => {
    const confirmDelete = window.confirm(
      "删除用户是危险且不可逆的操作，确定要删除该用户吗？"
    );
    if (!confirmDelete) {
      return;
    }
    const userId = users[index]._id;
    try {
      await axios.delete(`http://localhost:4000/api/users/${userId}`);
      const updated = [...users];
      updated.splice(index, 1);
      setUsers(updated);
    } catch (error) {
      console.error("删除用户失败:", error);
    }
  };

  const handleEdit = (index) => {
    setForm({
      name: users[index].name,
      phone: users[index].phone,
      password: "",
      confirmPassword: "",
      role: users[index].role || "", // 赋值 role
    });
    setEditingIndex(index);
    setModalOpen(true);
  };

  const filteredUsers = users.filter(
    (u) => u.name.includes(searchText) || u.phone.includes(searchText)
  );

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">平台用户</h1>

      <div className="flex justify-between mb-4 items-center">
        <div className="flex items-center space-x-2">
          <input
            className="border px-3 py-2 rounded"
            placeholder="搜索姓名或手机号"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            onClick={() => setSearchText("")}
          >
            清除
          </button>
        </div>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => {
            setForm({ name: "", phone: "", password: "", confirmPassword: "" });
            setEditingIndex(null);
            setModalOpen(true);
          }}
        >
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
            {filteredUsers.map((user, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">{user.name}</td>
                <td className="p-2">{user.phone}</td>
                <td className="p-2">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleString()
                    : ""}
                </td>
                <td className="p-2 space-x-2">
                  <button
                    className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                    onClick={() => handleEdit(index)}
                  >
                    编辑
                  </button>
                  <button
                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    onClick={() => handleDelete(index)}
                  >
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

      {/* 添加/编辑用户 Modal */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <div className="bg-white p-6 rounded shadow-md w-[400px]">
            <h2 className="text-lg font-bold mb-4">
              {editingIndex !== null ? "编辑用户" : "添加用户"}
            </h2>

            <div className="mb-4">
              <label className="block text-sm mb-1">
                <span className="text-red-500">*</span> 手机号：
              </label>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded"
                placeholder="请输入手机号"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm mb-1">
                <span className="text-red-500">*</span> 姓名：
              </label>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded"
                placeholder="请输入姓名"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm mb-1">角色：</label>
              <select
                className="w-full border px-3 py-2 rounded"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="">请选择角色</option>
                <option value="user">普通用户</option>
                <option value="vip">VIP</option>
                <option value="admin">管理员</option>
              </select>
            </div>
            {editingIndex === null && (
              <>
                <div className="mb-4">
                  <label className="block text-sm mb-1">
                    <span className="text-red-500">*</span> 密码：
                  </label>
                  <input
                    type="password"
                    className="w-full border px-3 py-2 rounded"
                    placeholder="请输入密码"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm mb-1">
                    <span className="text-red-500">*</span> 确认密码：
                  </label>
                  <input
                    type="password"
                    className="w-full border px-3 py-2 rounded"
                    placeholder="请再次输入密码"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                  />
                </div>
              </>
            )}
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 border rounded"
                onClick={() => setModalOpen(false)}
              >
                取消
              </button>
              <button
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                onClick={handleAddOrEditUser}
                disabled={
                  !form.name ||
                  !form.phone ||
                  (editingIndex === null &&
                    (!form.password || !form.confirmPassword))
                }
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
