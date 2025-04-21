import React, { useState } from "react";
import InspectionDetailModal from "./components/InspectionDetailModal";

const InspectionList = () => {
  const [plateNumber, setPlateNumber] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orders, setOrders] = useState([
    {
      orderId: "1745237852417447",
      plate: "新N1948C",
      vin: "LBEJMBKB4BX253266",
      engine: "BB151143",
      model: "轿车",
      year: "2011",
      status: "10",
      mileage: "172305",
      energy: "3",
    },
    {
      orderId: "17452379954245981",
      plate: "新N198C",
      vin: "LBEJMBKB4BX253266",
      engine: "BB151143",
      model: "轿车",
      year: "2011",
      status: "10",
      mileage: "150000",
      energy: "3",
    },
    {
      orderId: "17452340932540956",
      plate: "新PN665",
      vin: "LVBV3JWB6K014862",
      engine: "K01308",
      model: "福田",
      year: "2019",
      status: "30",
      mileage: "82000",
      energy: "2",
    },
  ]);

  const [form, setForm] = useState({
    orderId: "",
    plate: "",
    vin: "",
    engine: "",
    model: "",
    year: "",
    status: "",
    mileage: "",
    energy: "",
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const handleSearch = () => {
    console.log("搜索车牌号：", plateNumber);
  };

  const handleDelete = (index) => {
    const updated = [...orders];
    updated.splice(index, 1);
    setOrders(updated);
  };

  const handleEdit = (index) => {
    setForm(orders[index]);
    setEditingIndex(index);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (editingIndex !== null) {
      const updated = [...orders];
      updated[editingIndex] = form;
      setOrders(updated);
    } else {
      setOrders([form, ...orders]);
    }
    setModalOpen(false);
    setForm({
      orderId: "",
      plate: "",
      vin: "",
      engine: "",
      model: "",
      year: "",
      status: "",
      mileage: "",
      energy: "",
    });
    setEditingIndex(null);
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">订单列表</h1>

      {/* 搜索栏 + 添加 */}
      <div className="flex items-center gap-4 mb-4">
        <input
          value={plateNumber}
          onChange={(e) => setPlateNumber(e.target.value)}
          placeholder="如：浙A88888"
          className="border px-3 py-2 rounded w-64"
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={handleSearch}
        >
          查询
        </button>
        <button
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          onClick={() => {
            setForm({
              orderId: Date.now().toString(),
              plate: "",
              vin: "",
              engine: "",
              model: "",
              year: "",
              status: "",
              mileage: "",
              energy: "",
            });
            setEditingIndex(null);
            setModalOpen(true);
          }}
        >
          添加订单
        </button>
      </div>

      {/* 表格 */}
      <div className="bg-white shadow rounded p-4 overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">订单号</th>
              <th className="p-2">车牌号</th>
              <th className="p-2">车架号</th>
              <th className="p-2">发动机号</th>
              <th className="p-2">车型</th>
              <th className="p-2">年份</th>
              <th className="p-2">状态</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((row, index) => (
              <tr key={row.orderId} className="border-b">
                <td className="p-2">{row.orderId}</td>
                <td className="p-2">{row.plate}</td>
                <td className="p-2">{row.vin}</td>
                <td className="p-2">{row.engine}</td>
                <td className="p-2">{row.model}</td>
                <td className="p-2">{row.year}</td>
                <td className="p-2">{row.status}</td>
                <td className="p-2 space-x-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => setSelectedOrder(row)}
                  >
                    详情
                  </button>
                  <button
                    className="text-yellow-600 hover:underline"
                    onClick={() => handleEdit(index)}
                  >
                    编辑
                  </button>
                  <button
                    className="text-red-600 hover:underline"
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

      {/* 分页 */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2">
        <span className="cursor-pointer px-2 py-1 border rounded bg-blue-100 text-blue-700">
          1
        </span>
        <span className="cursor-pointer px-2 py-1 border rounded">2</span>
        <span className="cursor-pointer px-2 py-1 border rounded">3</span>
        <span className="cursor-pointer px-2 py-1 border rounded">...</span>
        <span className="cursor-pointer px-2 py-1 border rounded">17360</span>
      </div>

      {/* 弹出详情模态框 */}
      <InspectionDetailModal
        isOpen={!!selectedOrder}
        data={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />

      {/* 添加/编辑 Modal（简化表单） */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-[500px]">
            <h2 className="text-lg font-bold mb-4">
              {editingIndex !== null ? "编辑订单" : "新增订单"}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "车牌号", name: "plate" },
                { label: "车架号", name: "vin" },
                { label: "发动机号", name: "engine" },
                { label: "车型", name: "model" },
                { label: "年份", name: "year" },
                { label: "状态", name: "status" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium mb-1">
                    {field.label}
                  </label>
                  <input
                    className="w-full border px-3 py-2 rounded"
                    value={form[field.name]}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-6 space-x-3">
              <button
                className="px-4 py-2 border rounded"
                onClick={() => setModalOpen(false)}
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
      )}
    </div>
  );
};

export default InspectionList;
