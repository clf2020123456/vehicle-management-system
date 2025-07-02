import React, { useState, useEffect } from "react";
import InspectionDetailModal from "./components/InspectionDetailModal"; // 确保路径正确
import axios from "axios";
import API_BASE from "./env/apiBase";

const Inspection = () => {
  const [plateNumber, setPlateNumber] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async (plate = "", pageNum = 1) => {
    try {
      const response = await API_BASE.get("/api/repair-levels", {
        params: { plate, page: pageNum, pageSize },
      });
      if (response.data && response.data.success) {
        setData(response.data.data);
        setPage(response.data.pagination.page);
        setTotalPages(response.data.pagination.totalPages);
      } else {
        setData([]);
        setTotalPages(1);
      }
    } catch (error) {
      // console.error("获取维修登记数据失败:", error);
      setData([]);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    fetchData("", 1);
  }, []);

  const handleSearch = () => {
    setPage(1);
    fetchData(plateNumber, 1);
  };

  const handlePageClick = (pageNum) => {
    if (pageNum !== page && pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
      fetchData(plateNumber, pageNum);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxPageButtons = 5;
    let startPage = Math.max(1, page - Math.floor(maxPageButtons / 2));
    let endPage = startPage + maxPageButtons - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxPageButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <span
          key={i}
          className={`cursor-pointer px-2 py-1 border rounded ${
            i === page
              ? "bg-blue-100 text-blue-700"
              : "hover:bg-gray-200 text-gray-700"
          }`}
          onClick={() => handlePageClick(i)}
        >
          {i}
        </span>
      );
    }

    if (startPage > 1) {
      pages.unshift(
        <span
          key="start-ellipsis"
          className="px-2 py-1 border rounded cursor-default"
        >
          ...
        </span>
      );
      pages.unshift(
        <span
          key={1}
          className={`cursor-pointer px-2 py-1 border rounded ${
            page === 1
              ? "bg-blue-100 text-blue-700"
              : "hover:bg-gray-200 text-gray-700"
          }`}
          onClick={() => handlePageClick(1)}
        >
          1
        </span>
      );
    }

    if (endPage < totalPages) {
      pages.push(
        <span
          key="end-ellipsis"
          className="px-2 py-1 border rounded cursor-default"
        >
          ...
        </span>
      );
      pages.push(
        <span
          key={totalPages}
          className={`cursor-pointer px-2 py-1 border rounded ${
            page === totalPages
              ? "bg-blue-100 text-blue-700"
              : "hover:bg-gray-200 text-gray-700"
          }`}
          onClick={() => handlePageClick(totalPages)}
        >
          {totalPages}
        </span>
      );
    }

    return pages;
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
                <td className="p-2">{row.orderNumber}</td>
                <td className="p-2">{row.plate}</td>
                <td className="p-2">{row.vin}</td>
                <td className="p-2">{row.engineNo}</td>
                <td className="p-2">{row.model}</td>
                <td className="p-2">{row.year}</td>
                <td className="p-2">
                  {row.energyType === "汽油车" && (
                    <span className="text-yellow-600 font-semibold">
                      {row.energyType}
                    </span>
                  )}
                  {row.energyType === "天然气" && (
                    <span className="text-green-600 font-semibold">
                      {row.energyType}
                    </span>
                  )}
                  {row.energyType === "柴油车" && (
                    <span className="text-blue-600 font-semibold">
                      {row.energyType}
                    </span>
                  )}
                  {!["汽油车", "天然气", "柴油车"].includes(row.energyType) && (
                    <span>{row.energyType}</span>
                  )}
                </td>
                <td className="p-2">
                  <button
                    className="px-2 py-1 text-blue-600 hover:underline mr-2"
                    onClick={() => setSelectedOrder(row)}
                  >
                    详情
                  </button>
                  <button
                    className="px-2 py-1 text-red-600 hover:underline"
                    onClick={() => {
                      if (
                        window.confirm("确定要删除该订单吗？此操作不可恢复！")
                      ) {
                        API_BASE.delete(`/api/repair-levels/${row._id}`)
                          .then(() => {
                            alert("删除成功");
                            fetchData(plateNumber, page);
                          })
                          .catch((error) => {
                            // console.error("删除失败:", error);
                            alert("删除失败，请稍后重试");
                          });
                      }
                    }}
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
        {renderPageNumbers()}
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
