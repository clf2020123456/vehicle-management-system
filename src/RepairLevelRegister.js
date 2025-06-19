import React, { useState, useEffect } from "react";
import apiBase from "./env/apiBase";
import { Cascader } from "antd";
import "antd/dist/reset.css";

function RepairLevelRegister(props) {
  const [form, setForm] = useState({
    syncIM: false,
    plateFirstChar: "",
    plateRest: "",
    plateColor: "蓝牌",
    vin: "",
    engineNo: "",
    model: "",
    brand: "",
    factoryDate: "",
    usage: "",
    inspectionNo: "",
    year: "",
    mileage: "",
    energyType: "汽油车",
    driveType: "",
    maxWeight: "",
    firstRegisterDate: "",
    engineDisplacement: "",
    ownerName: "",
    ownerContact: "",
    location: [],
  });

  const [options, setOptions] = useState([]);

  const chinesePlateChars = [
    "转",
    "新",
    "架",
    "注",
    "晋",
    "京",
    "津",
    "冀",
    "蒙",
    "黑",
    "吉",
    "辽",
    "陕",
    "甘",
    "宁",
    "青",
    "川",
    "渝",
    "藏",
    "桂",
    "粤",
    "琼",
    "豫",
    "鄂",
    "湘",
    "闽",
    "赣",
    "沪",
    "浙",
    "皖",
    "苏",
    "鲁",
    "贵",
    "云",
  ];

  useEffect(() => {
    // 加载省市区数据，假设有本地json文件或api接口
    // 这里示例用apiBase请求后端接口获取省份列表，后续动态加载市区
    apiBase.get("/api/provinces").then((res) => {
      if (res.data.success) {
        const provinces = res.data.data.map((prov) => ({
          value: prov,
          label: prov,
          isLeaf: false,
        }));
        setOptions(provinces);
      }
    });
  }, []);

  const loadData = (selectedOptions) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    targetOption.loading = true;

    if (selectedOptions.length === 1) {
      // 选中省，加载市
      apiBase
        .get("/api/cities", { params: { province: targetOption.value } })
        .then((res) => {
          targetOption.loading = false;
          if (res.data.success) {
            targetOption.children = res.data.data.map((city) => ({
              value: city,
              label: city,
              isLeaf: false,
            }));
            setOptions([...options]);
          }
        });
    } else if (selectedOptions.length === 2) {
      // 选中市，加载区
      apiBase
        .get("/api/districts", { params: { city: targetOption.value } })
        .then((res) => {
          targetOption.loading = false;
          if (res.data.success) {
            targetOption.children = res.data.data.map((district) => ({
              value: district,
              label: district,
              isLeaf: true,
            }));
            setOptions([...options]);
          }
        });
    }
  };

  const onChange = (value) => {
    setForm({
      ...form,
      location: value,
    });
  };

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.ownerName || form.ownerName.trim() === "") {
      alert("车主姓名为必填项");
      return;
    }
    if (!form.plateFirstChar) {
      alert("请选择车牌第一个汉字");
      return;
    }
    if (!form.plateRest || form.plateRest.trim() === "") {
      alert("请输入车牌号剩余部分");
      return;
    }
    if (!form.location || form.location.length !== 3) {
      alert("请选择车辆所在地的省、市、区");
      return;
    }
    // 合并车牌号
    const fullPlate = form.plateFirstChar + form.plateRest.toUpperCase();
    // 从localStorage读取当前登录用户手机号
    const loginUserPhone = localStorage.getItem("loginUser");
    // 将location数组拆分为province, city, district
    const [province, city, district] = form.location;
    const submitData = {
      ...form,
      plate: fullPlate,
      phone: loginUserPhone,
      province,
      city,
      district,
    };
    // 删除plateFirstChar、plateRest和location，避免冗余
    delete submitData.plateFirstChar;
    delete submitData.plateRest;
    delete submitData.location;

    apiBase
      .post("/api/repair-level-register", submitData)
      .then((res) => {
        if (res.data.success) {
          alert("保存成功");
        } else {
          alert("保存失败：" + (res.data.message || "未知错误"));
        }
      })
      .catch((err) => {
        alert("保存失败：" + err.message);
      });
  }

  function handleBack() {
    if (props.history && props.history.goBack) {
      props.history.goBack();
    } else if (window.history) {
      window.history.back();
    }
  }

  // 字段渲染函数
  function renderInput(
    label,
    name,
    type = "text",
    placeholder = "",
    extraProps = {}
  ) {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-gray-200 py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-gray-600 text-base",
            htmlFor: name,
          },
          label
        ),
        React.createElement("input", {
          key: "input",
          type,
          name,
          id: name,
          value: form[name],
          onChange: handleChange,
          placeholder,
          className:
            "w-full px-4 py-2 text-gray-700 focus:outline-none bg-transparent",
          ...extraProps,
        }),
      ]
    );
  }

  // 车牌号第一个汉字选择框和剩余部分输入框
  function renderPlateInput() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-gray-200 py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-gray-600 text-base",
            htmlFor: "plateFirstChar",
          },
          "车牌号"
        ),
        React.createElement(
          "select",
          {
            key: "select",
            name: "plateFirstChar",
            id: "plateFirstChar",
            value: form.plateFirstChar,
            onChange: handleChange,
            className:
              "px-4 py-2 text-gray-700   h-[45px] bg-transparent border border-gray-300 rounded-l-md focus:outline-none",
          },
          [
            React.createElement("option", { key: "", value: "" }, "请选择"),
            ...chinesePlateChars.map((char) =>
              React.createElement("option", { key: char, value: char }, char)
            ),
          ]
        ),
        React.createElement("input", {
          key: "input",
          type: "text",
          name: "plateRest",
          id: "plateRest",
          value: form.plateRest,
          onChange: handleChange,
          placeholder: "请输入车牌号剩余部分（字母数字）",
          pattern: "^[A-Z0-9]{1,7}$",
          title: "请输入车牌号剩余部分，支持字母和数字，长度1-7",
          className:
            "w-full px-4 py-2   h-[45px]  text-gray-700 focus:outline-none bg-transparent rounded-r-md border border-l-0 border-gray-300",
          style: { maxWidth: "200px" },
        }),
      ]
    );
  }

  // 能源类型单选
  function renderEnergyType() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-gray-200 py-2 mb-4" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-gray-600 text-base",
          },
          "能源类型"
        ),
        React.createElement(
          "div",
          { key: "radios", className: "flex gap-4" },
          ["汽油车", "柴油车", "天然气车"].map((type) =>
            React.createElement(
              "label",
              { key: type, className: "flex items-center text-gray-700" },
              [
                React.createElement("input", {
                  key: "radio",
                  type: "radio",
                  name: "energyType",
                  value: type,
                  checked: form.energyType === type,
                  onChange: handleChange,
                  className: "mr-1",
                }),
                type,
              ]
            )
          )
        ),
      ]
    );
  }

  function renderLocationSelect() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-gray-200 py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-gray-600 text-base",
            htmlFor: "location",
          },
          "车辆所在地"
        ),
        React.createElement(Cascader, {
          key: "cascader",
          options: options,
          loadData: loadData,
          onChange: onChange,
          value: form.location,
          changeOnSelect: false,
          placeholder: "请选择省/市/区",
          style: { width: "100%" },
        }),
      ]
    );
  }

  return React.createElement(
    "div",
    { className: "flex flex-col h-screen bg-gray-50" },
    [
      // 顶部渐变背景
      React.createElement("div", {
        key: "topbg",
        className: "bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full",
      }),
      // 居中卡片
      React.createElement(
        "div",
        {
          key: "center",
          className:
            "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2",
        },
        React.createElement(
          "form",
          {
            onSubmit: handleSubmit,
            className: "bg-white shadow-md rounded-lg p-10 w-[800px]",
          },
          [
            React.createElement(
              "h2",
              {
                key: "title",
                className: "text-center text-3xl font-bold text-gray-900 mb-8",
              },
              "维修登记"
            ),
            React.createElement(
              "div",
              {
                key: "formGrid",
                className: "grid grid-cols-2 gap-x-4",
              },
              [
                renderPlateInput(),
                renderLocationSelect(),
                React.createElement(
                  "div",
                  {
                    key: "plateColor",
                    className:
                      "flex items-center border-b-2 border-gray-200 py-2 mb-2",
                  },
                  [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className: "w-28 text-gray-600 text-base",
                        htmlFor: "plateColor",
                      },
                      "车牌颜色"
                    ),
                    React.createElement(
                      "div",
                      {
                        key: "radios",
                        className: "flex gap-4 flex-wrap items-center",
                      },
                      ["蓝牌", "白牌", "黑牌", "黄绿", "绿渐", "其他"].map(
                        (color) =>
                          React.createElement(
                            "label",
                            {
                              key: color,
                              className:
                                "flex items-center text-gray-700 whitespace-nowrap",
                            },
                            [
                              React.createElement("input", {
                                key: "radio",
                                type: "radio",
                                name: "plateColor",
                                value: color,
                                checked: form.plateColor === color,
                                onChange: handleChange,
                                className: "mr-1",
                              }),
                              color,
                            ]
                          )
                      )
                    ),
                  ]
                ),
                renderInput("车辆识别码", "vin", "text", "请输入车辆识别码"),
                renderInput("发动机号", "engineNo", "text", "请输入发动机号"),
                renderInput("车型", "model", "text", "请输入车型"),
                renderInput("品牌", "brand", "text", "请输入品牌"),
                renderInput(
                  "车辆出厂日期",
                  "factoryDate",
                  "date",
                  "mm/dd/yyyy"
                ),
                renderInput("使用性质", "usage", "text", "请输入使用性质"),
                renderInput(
                  "环检报告号",
                  "inspectionNo",
                  "text",
                  "请输入环检报告号"
                ),
                renderInput("年份", "year", "text", "请输入年份"),
                renderInput("里程", "mileage", "text", "请输入里程"),
                renderInput("驱动类型", "driveType", "text", "请输入驱动类型"),
                renderInput(
                  "最大总质量",
                  "maxWeight",
                  "text",
                  "请输入最大总质量"
                ),
                renderInput(
                  "初次登记日期",
                  "firstRegisterDate",
                  "date",
                  "mm/dd/yyyy"
                ),
                renderInput(
                  "发动机排量",
                  "engineDisplacement",
                  "text",
                  "请输入发动机排量"
                ),
                renderInput("车主姓名", "ownerName", "text", "请输入车主姓名", {
                  required: true,
                }),
                renderInput(
                  "车主联系方式",
                  "ownerContact",
                  "text",
                  "请输入车主联系方式（选填）"
                ),
              ]
            ),
            renderEnergyType(),
            // 按钮区
            React.createElement(
              "div",
              { key: "btns", className: "flex justify-between mt-8 gap-4" },
              [
                React.createElement(
                  "button",
                  {
                    key: "back",
                    type: "button",
                    onClick: handleBack,
                    className:
                      "w-1/2 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-all duration-300",
                  },
                  "返回"
                ),
                React.createElement(
                  "button",
                  {
                    key: "save",
                    type: "submit",
                    className:
                      "w-1/2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-300",
                  },
                  "保存"
                ),
              ]
            ),
          ]
        )
      ),
    ]
  );
}

export default RepairLevelRegister;
