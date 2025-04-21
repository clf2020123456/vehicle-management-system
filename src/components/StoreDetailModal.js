import React from "react";

const StoreDetailModal = ({ isOpen, onClose, store }) => {
  if (!isOpen || !store) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-3xl">
        <h2 className="text-lg font-bold mb-4">门店详情</h2>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="font-medium">名称：</label>
            <div>{store.name}</div>
          </div>
          <div>
            <label className="font-medium">地区：</label>
            <div>{store.address || "暂无信息"}</div>
          </div>
          <div className="col-span-2">
            <label className="font-medium">地址：</label>
            <div>{store.address || "暂无地址"}</div>
          </div>
        </div>

        <div className="border-t pt-4">
          <label className="block mb-2 font-medium">连接平台：</label>
          <select className="border px-3 py-2 rounded w-full mb-4">
            <option value="">请选择</option>
            <option value="微信">微信</option>
            <option value="钉钉">钉钉</option>
          </select>

          <button className="bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-600">
            保存
          </button>
          <button
            className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
            onClick={onClose}
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreDetailModal;
