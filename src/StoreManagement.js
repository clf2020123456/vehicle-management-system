// StoreManagement.js
import React, { useState } from "react";
import apiBase from "./env/apiBase";
import AddStoreModal from "./components/AddStoreModal";
import StoreDetailModal from "./components/StoreDetailModal";

const StoreManagement = () => {
  const [name, setName] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);

  const handleViewDetail = (store) => {
    setSelectedStore(store);
    setDetailOpen(true);
  };

  const stores = [
    {
      name: "宝鸡市金台区华瑞汽车修理厂",
      address: "",
      representative: "",
      phone: "",
      status: "保存",
      registerTime: "2025-04-21 11:41:47",
    },
    {
      name: "卓新市细河区鑫星汽车修配中心",
      address: "",
      representative: "",
      phone: "",
      status: "保存",
      registerTime: "2025-04-15 15:53:08",
    },
    {
      name: "北京市金智联科技有限公司",
      address: "北京建兴潞水汽车产业园",
      representative: "杨启斌",
      phone: "18710157548",
      status: "保存",
      registerTime: "2025-04-15 11:00:29",
    },
    {
      name: "广州市凯泰汽车修配厂",
      address: "",
      representative: "",
      phone: "",
      status: "保存",
      registerTime: "2025-04-12 17:47:16",
    },
    {
      name: "海口美兰德耐汽车修理厂",
      address: "海口市美兰区人民路街道海昌路5号",
      representative: "冯德委",
      phone: "13807579976",
      status: "保存",
      registerTime: "2025-04-11 14:00:15",
    },
  ];

  const handleSearch = () => {
    console.log({ name, province, city, district });
  };

  const handleSave = async (data) => {
    try {
      const response = await apiBase.post("/api/stores", data);
      const result = response.data;
      if (result.success) {
        alert("门店添加成功");
        setModalOpen(false);
        // 可以在这里调用接口刷新门店列表
      } else {
        alert("门店添加失败：" + result.message);
      }
    } catch (error) {
      alert("请求异常：" + error.message);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">门店管理</h1>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={() => setModalOpen(true)}
        >
          添加
        </button>
      </div>

      {/* 查询栏 */}
      <div className="bg-white p-4 shadow rounded flex flex-wrap gap-4 items-center mb-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="请输入门店名称"
          className="border px-3 py-2 rounded w-64"
        />
        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="border px-3 py-2 rounded w-40"
        >
          <option value="">请选择省</option>
          <option value="广东">广东</option>
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border px-3 py-2 rounded w-40"
        >
          <option value="">请选择市</option>
          <option value="深圳">深圳</option>
        </select>
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="border px-3 py-2 rounded w-40"
        >
          <option value="">请选择区</option>
          <option value="南山">南山</option>
        </select>
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          查询
        </button>
      </div>

      {/* 门店表格 */}
      <div className="bg-white shadow rounded p-4 overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">门店名称</th>
              <th className="p-2">注册地址</th>
              <th className="p-2">法人代表</th>
              <th className="p-2">联系电话</th>
              <th className="p-2">状态</th>
              <th className="p-2">注册时间</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">{store.name}</td>
                <td className="p-2">{store.address}</td>
                <td className="p-2">{store.representative}</td>
                <td className="p-2">{store.phone}</td>
                <td className="p-2">{store.status}</td>
                <td className="p-2">{store.registerTime}</td>
                <td className="p-2 space-x-2">
                  <button
                    className="px-2 py-1 text-blue-600 hover:underline"
                    onClick={() => handleViewDetail(store)}
                  >
                    详情
                  </button>
                  <button className="px-2 py-1 text-red-500 hover:underline">
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页区域（静态） */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2">
        <span className="cursor-pointer px-2 py-1 border rounded bg-blue-100 text-blue-700">
          1
        </span>
        <span className="cursor-pointer px-2 py-1 border rounded">2</span>
        <span className="cursor-pointer px-2 py-1 border rounded">3</span>
        <span className="cursor-pointer px-2 py-1 border rounded">...</span>
        <span className="cursor-pointer px-2 py-1 border rounded">105</span>
      </div>

      {/* 添加门店弹窗 */}
      <AddStoreModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {/* 门店详情弹窗 */}
      <StoreDetailModal
        isOpen={detailOpen}
        store={selectedStore}
        onClose={() => setDetailOpen(false)}
      />
    </div>
  );
};

export default StoreManagement;
