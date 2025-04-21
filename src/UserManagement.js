import React from "react";

const UserManagement = () => {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">平台用户管理</h1>

      <div className="flex space-x-4 mb-6">
        <button className="bg-green-500 text-white px-4 py-2 rounded">
          新增用户
        </button>
        <button className="bg-yellow-500 text-white px-4 py-2 rounded">
          编辑用户
        </button>
        <button className="bg-red-500 text-white px-4 py-2 rounded">
          删除用户
        </button>
      </div>

      <div className="bg-white shadow rounded p-4">
        <p className="text-gray-600">
          用户信息列表（手机号、用户名、权限组、状态）将在这里展示。
        </p>
      </div>
    </div>
  );
};

export default UserManagement;
