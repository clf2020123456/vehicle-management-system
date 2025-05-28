import React, { useState, useEffect } from "react";
import InspectionDetailModal from "./components/InspectionDetailModal"; // 确保路径正确
import axios from "axios";
import API_BASE from "./env/apiBase";

const Inspection = () => {
  const [plateNumber, setPlateNumber] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [data, setData] = useState([]);

  const fetchData = async (plate = "") => {
    try {
      const response = await axios.get(`${API_BASE}/api/repair-levels`, {
        params: { plate },
      });
      if (response.data && response.data.success) {
        setData(response.data.data);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("获取维修登记数据失败:", error);
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = () => {
    fetchData(plateNumber);
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">订单列表</h1>

      {/* 搜索栏 */}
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
            {data.map((row, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">{row.orderId}</td>
                <td className="p-2">{row.plate}</td>
                <td className="p-2">{row.vin}</td>
                <td className="p-2">{row.engineNo}</td>
                <td className="p-2">{row.model}</td>
                <td className="p-2">{row.year}</td>
                <td className="p-2">{row.energyType}</td>
                <td className="p-2">
                  <button
                    className="px-2 py-1 text-blue-600 hover:underline"
                    onClick={() => setSelectedOrder(row)}
                  >
                    详情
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
    </div>
  );
};

export default Inspection;
