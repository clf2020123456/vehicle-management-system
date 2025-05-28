import React, { useState } from "react";

const AiDiagnosis = () => {
  const [data] = useState([
    { id: 900, name: "统计模板管理", type: "分页列表" },
    { id: 1001, name: "企业设备", type: "分页列表" },
    { id: 1002, name: "DPF清洗记录", type: "分页列表" },
    { id: 1003, name: "DPF使用统计", type: "分页列表" },
    { id: 1004, name: "DPF账户", type: "分页列表" },
    { id: 1005, name: "企业列表", type: "分页列表" },
    { id: 1006, name: "M站车里数据记录", type: "分页列表" },
    { id: 2000, name: "商品交易记录", type: "分页列表" },
    { id: 2001, name: "按企业统计", type: "分页列表" },
    { id: 2002, name: "按商品统计", type: "分页列表" },
    { id: 3000, name: "销售推荐关系", type: "分页列表" },
    { id: 5000, name: "车辆品牌厂家", type: "List列表" },
    { id: 5001, name: "车系", type: "分页列表" },
    { id: 5002, name: "车型参数", type: "分页列表" },
  ]);

  return (
    <div className="p-6 flex flex-col max-h-[80vh]">
      <h1 className="text-xl font-bold mb-4 flex-shrink-0">AI诊断结果</h1>

      <div className="mb-4 flex justify-end flex-shrink-0">
        <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
          导出
        </button>
      </div>

      <div className="bg-white shadow rounded p-4 overflow-x-auto overflow-y-auto flex-grow">
        <table className="w-full text-sm text-left text-gray-700">
          <thead>
            <tr className="bg-gray-100 text-gray-800 font-semibold">
              <th className="p-2">ID</th>
              <th className="p-2">名称</th>
              <th className="p-2">列表类型</th>
              <th className="p-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-2">{item.id}</td>
                <td className="p-2">{item.name}</td>
                <td className="p-2">{item.type}</td>
                <td className="p-2 text-blue-600 cursor-pointer hover:underline">
                  刷新
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页静态模拟 */}
      <div className="flex justify-end mt-4 text-sm text-gray-500 space-x-2 flex-shrink-0">
        <button className="px-2 border rounded">{"<"}</button>
        <button className="px-3 border rounded bg-blue-100 text-blue-600">
          1
        </button>
        <button className="px-2 border rounded">{">"}</button>
      </div>
    </div>
  );
};

export default AiDiagnosis;
