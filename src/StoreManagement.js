import React, { useState, useEffect } from "react";
import apiBase from "./env/apiBase";
import AddStoreModal from "./components/AddStoreModal";
import StoreDetailModal from "./components/StoreDetailModal";

const StoreManagement = () => {
  const [name, setName] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [provinceList, setProvinceList] = useState([]);
  const [cityList, setCityList] = useState([]);
  const [districtList, setDistrictList] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await apiBase.get("/api/stores");
        if (response.data.success) {
          setStores(response.data.data);
        } else {
          alert("获取门店列表失败：" + response.data.message);
        }
      } catch (error) {
        alert("请求异常：" + error.message);
      }
    };

    const fetchProvinces = async () => {
      try {
        const response = await apiBase.get("/api/provinces");
        if (response.data.success) {
          setProvinceList(response.data.data);
        } else {
          alert("获取省份列表失败：" + response.data.message);
        }
      } catch (error) {
        alert("请求异常：" + error.message);
      }
    };

    fetchStores();
    fetchProvinces();
  }, []);

  // 省份变化时，重置市和区，加载市列表
  useEffect(() => {
    if (province) {
      const fetchCities = async () => {
        try {
          const response = await apiBase.get("/api/cities", {
            params: { province },
          });
          if (response.data.success) {
            setCityList(response.data.data);
          } else {
            alert("获取市列表失败：" + response.data.message);
            setCityList([]);
          }
        } catch (error) {
          alert("请求异常：" + error.message);
          setCityList([]);
        }
      };
      fetchCities();
    } else {
      setCityList([]);
    }
    setCity("");
    setDistrict("");
    setDistrictList([]);
  }, [province]);

  // 市变化时，重置区，加载区列表
  useEffect(() => {
    if (city) {
      const fetchDistricts = async () => {
        try {
          const response = await apiBase.get("/api/districts", {
            params: { city },
          });
          if (response.data.success) {
            setDistrictList(response.data.data);
          } else {
            alert("获取区列表失败：" + response.data.message);
            setDistrictList([]);
          }
        } catch (error) {
          alert("请求异常：" + error.message);
          setDistrictList([]);
        }
      };
      fetchDistricts();
    } else {
      setDistrictList([]);
    }
    setDistrict("");
  }, [city]);

  const handleViewDetail = (store) => {
    setSelectedStore(store);
    setDetailOpen(true);
  };

  const handleSave = async (storeData) => {
    try {
      const response = await apiBase.post("/api/stores", storeData);
      const result = response.data;
      if (result.success) {
        alert("门店添加成功");
        setModalOpen(false);
        // 刷新门店列表
        const refreshed = await apiBase.get("/api/stores");
        if (refreshed.data.success) {
          setStores(refreshed.data.data);
        }
      } else {
        alert("门店添加失败：" + result.message);
      }
    } catch (error) {
      alert("请求异常：" + error.message);
    }
  };

  const handleSearch = async () => {
    try {
      const params = {};
      if (name) params.name = name;
      if (province) params.province = province;
      if (city) params.city = city;
      if (district) params.district = district;
      const response = await apiBase.get("/api/stores", { params });
      if (response.data.success) {
        setStores(response.data.data);
      } else {
        alert("查询门店失败：" + response.data.message);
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

      {/* 查询区域 */}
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
          {provinceList.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border px-3 py-2 rounded w-40"
          disabled={!province}
        >
          <option value="">请选择市</option>
          {cityList.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="border px-3 py-2 rounded w-40"
          disabled={!city}
        >
          <option value="">请选择区</option>
          {districtList.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          查询
        </button>
      </div>

      {/* 门店列表 */}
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
                <td className="p-2">{store.registerAddress}</td>
                <td className="p-2">{store.representative}</td>
                <td className="p-2">{store.phone}</td>
                <td className="p-2">{store.status || "保存"}</td>
                <td className="p-2">
                  {store.createdAt
                    ? new Date(store.createdAt).toLocaleString()
                    : ""}
                </td>
                <td className="p-2 space-x-2">
                  <button
                    className="px-2 py-1 text-blue-600 hover:underline"
                    onClick={() => handleViewDetail(store)}
                  >
                    详情
                  </button>
                  <button
                    className="px-2 py-1 text-red-500 hover:underline"
                    onClick={() => {
                      if (window.confirm("确定要删除该门店吗？")) {
                        apiBase
                          .delete(`/api/stores/${store._id}`)
                          .then((res) => {
                            if (res.data.success) {
                              alert("删除成功");
                              // 删除成功后刷新门店列表
                              setStores((prev) =>
                                prev.filter((s) => s._id !== store._id)
                              );
                            } else {
                              alert("删除失败");
                            }
                          })
                          .catch(() => {
                            alert("删除失败");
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
        <span className="cursor-pointer px-2 py-1 border rounded bg-blue-100 text-blue-700">
          1
        </span>
        <span className="cursor-pointer px-2 py-1 border rounded">2</span>
        <span className="cursor-pointer px-2 py-1 border rounded">3</span>
      </div>

      {/* 添加弹窗 */}
      <AddStoreModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {/* 详情弹窗 */}
      <StoreDetailModal
        isOpen={detailOpen}
        store={selectedStore}
        onClose={() => setDetailOpen(false)}
      />
    </div>
  );
};

export default StoreManagement;
