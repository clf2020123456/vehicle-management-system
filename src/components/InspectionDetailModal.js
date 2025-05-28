import React from "react";
import API_BASE from "../env/apiBase";

const InspectionDetailModal = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white w-[800px] max-h-[90vh] overflow-y-auto p-6 rounded shadow-lg">
        <h2 className="text-xl font-bold mb-4">订单：{data.orderId}</h2>

        <div className="grid grid-cols-2 gap-6">
          {/* 左侧 - 订单信息 */}
          <div>
            <h3 className="font-semibold mb-2">订单信息</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p>车牌号：{data.plate}</p>
              <p>VIN：{data.vin}</p>
              <p>发动机号：{data.engine}</p>
              <p>车型：{data.model}</p>
              <p>年份：{data.year}</p>
              <p>行驶里程：{data.mileage}</p>
              <p>能源类型：{data.energy}</p>
            </div>
          </div>

          {/* 右侧 - 检测记录（暂无数据） */}
          <div>
            <h3 className="font-semibold mb-2">检测记录</h3>
            <table className="w-full text-sm border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-2 py-1">检测编号</th>
                  <th className="border px-2 py-1">治理阶段</th>
                  <th className="border px-2 py-1">检测人</th>
                  <th className="border px-2 py-1">检测时间</th>
                  <th className="border px-2 py-1">检测结果</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    className="border px-2 py-2 text-center text-gray-400"
                    colSpan="5"
                  >
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            onClick={onClose}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default InspectionDetailModal;
