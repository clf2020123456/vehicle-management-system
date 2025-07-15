import React, { useState, useEffect } from "react";
import { Cascader, Select } from "antd";
import "antd/dist/reset.css";
import divisionTree from "./areaDataTransform";
import apiBase from "./env/apiBase";

const { Option } = Select;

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
    emissionStandard: "",
    maxWeight: "",
    firstRegisterDate: "",
    engineDisplacement: "",
    ownerName: "",
    ownerContact: "",
    location: [],
  });

  const [plateOptions, setPlateOptions] = useState([]);

  // 删除错误的import声明和重复代码
  // 将transformAreaData函数和相关逻辑放到组件外部

  const transformedOptions = divisionTree;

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

  useEffect(() => {
    // 组件加载时获取所有车牌号列表
    apiBase
      .get("/api/plates")
      .then((res) => {
        if (res.data.success) {
          setPlateOptions(res.data.data);
        }
      })
      .catch((err) => {
        console.error("获取车牌号列表失败:", err);
      });
  }, []);

  const handlePlateSelectChange = (value) => {
    if (!value) {
      return;
    }
    // 选中车牌号后，调用接口获取维修登记详情
    apiBase
      .get("/api/repair-level-details", { params: { plate: value } })
      .then((res) => {
        if (res.data.success && res.data.data) {
          const data = res.data.data;
          // 解析车牌号，拆分成plateFirstChar和plateRest
          const plate = data.plate || "";
          const plateFirstChar = plate.charAt(0);
          const plateRest = plate.slice(1);
          // 更新form状态，填充维修登记信息
          setForm((prevForm) => ({
            ...prevForm,
            plateFirstChar,
            plateRest,
            plateColor: data.plateColor || prevForm.plateColor,
            energyType: data.energyType || prevForm.energyType,
            ownerName: data.ownerName || prevForm.ownerName,
            ownerContact: data.ownerContact || prevForm.ownerContact,
            // 其他字段如果需要，可以继续添加
          }));
        }
      })
      .catch((err) => {
        console.error("获取维修登记详情失败:", err);
      });
  };

  function renderPlateSelect() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-white text-base flex items-center mr-4",
            htmlFor: "plateSelect",
          },
          [
            "选择已登记车牌号",
            React.createElement(
              "span",
              { key: "required", className: "text-red-400 ml-1" },
              ""
            ),
          ]
        ),
        React.createElement(
          Select,
          {
            key: "select",
            id: "plateSelect",
            showSearch: true,
            placeholder: "请选择车牌号",
            optionFilterProp: "children",
            onChange: handlePlateSelectChange,
            filterOption: (input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0,
            className:
              "w-full px-4 py-2 h-[45px] border      border-[#4c4cff] rounded-md focus:outline-none",
            dropdownClassName: "dark-cascader-popup",
            dropdownStyle: {
              backgroundColor: "#1a1a1a",
              color: "#ffffff",
            },
            style: {
              backgroundColor: "#101040", // ✅ 设置输入框背景为深色
              color: "#ffffff", // ✅ 设置字体颜色为白色
            },
            value: form.plateFirstChar + form.plateRest || undefined,
          },
          plateOptions.map((item) =>
            React.createElement(
              Option,
              { key: item.plate, value: item.plate },
              item.plate
            )
          )
        ),
      ]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    let hasError = false;
    let errorMessages = [];

    if (!form.plateFirstChar) {
      hasError = true;
      errorMessages.push("车牌号（第一个汉字）为必填项");
    }
    if (!form.plateRest || form.plateRest.trim() === "") {
      hasError = true;
      errorMessages.push("车牌号剩余部分为必填项");
    }
    if (!form.energyType || form.energyType.trim() === "") {
      hasError = true;
      errorMessages.push("能源类型为必填项");
    }
    if (!form.plateColor || form.plateColor.trim() === "") {
      hasError = true;
      errorMessages.push("车牌颜色为必填项");
    }
    if (!form.ownerName || form.ownerName.trim() === "") {
      hasError = true;
      errorMessages.push("车主姓名为必填项");
    }

    if (hasError) {
      alert(errorMessages.join("\n"));
      return;
    }

    if (!form.location || form.location.length !== 3) {
      alert("请选择车辆所在地的省、市、区");
      return;
    }
    const fullPlate = form.plateFirstChar + form.plateRest.toUpperCase();
    const loginUserPhone = localStorage.getItem("loginUser");
    const [province, city, district] = form.location;
    const submitData = {
      ...form,
      plate: fullPlate,
      phone: loginUserPhone,
      province,
      city,
      district,
    };
    delete submitData.plateRest;
    delete submitData.location;

    apiBase
      .post("/api/repair-level-register", submitData)
      .then((res) => {
        if (res.data.success) {
          alert("保存成功");
          // 保存成功后跳转
          if (props.history && props.history.push) {
            // 这里默认跳转到 /user-home/enterprise-tab
            props.history.push("/user-home/enterprise-tab");
          } else if (window.location) {
            window.location.href = "/user-home/enterprise-tab";
          }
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

  function renderInput(
    label,
    name,
    type = "text",
    placeholder = "",
    extraProps = {}
  ) {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-white text-base",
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
            "w-full px-4 py-2 text-white focus:outline-none bg-transparent",
          ...extraProps,
        }),
      ]
    );
  }

  function renderPlateInput() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-white text-base flex items-center mr-4",
            htmlFor: "plateFirstChar",
          },
          [
            "车牌号",
            React.createElement(
              "span",
              { key: "required", className: "text-red-400 ml-1" },
              "*"
            ),
          ]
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
              "px-4 py-2 text-white h-[45px] bg-transparent border border-[#4c4cff] rounded-l-md focus:outline-none",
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
            "w-full px-4 py-2 h-[45px] text-white focus:outline-none bg-transparent rounded-r-md border border-l-0 border-[#4c4cff]",
          style: { maxWidth: "200px" },
        }),
      ]
    );
  }

  function renderEnergyType() {
    return React.createElement(
      "div",
      { className: "flex items-center border-b-2 border-[#4c4cff] py-2 mb-4" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-white text-base flex items-center",
          },
          [
            "能源类型",
            React.createElement(
              "span",
              { key: "required", className: "text-red-400 ml-1" },
              "*"
            ),
          ]
        ),
        React.createElement(
          "div",
          { key: "radios", className: "flex gap-4" },
          ["汽油车", "柴油车", "天然气车"].map((type) =>
            React.createElement(
              "label",
              { key: type, className: "flex items-center text-white" },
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
      { className: "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2" },
      [
        React.createElement(
          "label",
          {
            key: "label",
            className: "w-28 text-white text-base flex items-center",
            htmlFor: "location",
          },
          [
            "车辆所在地",
            React.createElement(
              "span",
              { key: "required", className: "text-red-400 ml-1" },
              "*"
            ),
          ]
        ),
        React.createElement("div", { style: { width: "100%" } }, [
          // ✅ 控制宽度
          React.createElement(Cascader, {
            key: "cascader",
            options: transformedOptions,
            onChange: onChange,
            value: form.location,
            changeOnSelect: false,
            placeholder: "请选择省/市/区",
            className: "custom-cascader",
            popupClassName: "dark-cascader-popup",
            style: { width: "100%" }, // 保持和 div 一致
          }),
        ]),
      ]
    );
  }

  return React.createElement(
    "div",
    { className: "flex flex-col h-screen bg-[#080532] text-white" },
    [
      React.createElement("div", {
        key: "topbg",
        className:
          "bg-gradient-to-b from-[#101040] to-[#080532] h-[40%] w-full",
      }),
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
            className:
              "bg-transparent shadow-md rounded-2xl p-10 w-[800px] border border-[#4c4cff]",
          },
          [
            React.createElement(
              "h2",
              {
                key: "title",
                className: "text-center text-3xl font-bold text-white mb-8",
              },
              "维修登记"
            ),
            React.createElement(
              "div",
              { key: "plateSelectRow", className: "mb-10" }, // ✅ 增加底部间距
              [renderPlateSelect()]
            ),
            React.createElement(
              "div",

              { key: "formGrid", className: "grid grid-cols-2 gap-x-4" },
              [
                renderPlateInput(),
                renderLocationSelect(),
                React.createElement(
                  "div",
                  {
                    key: "plateColor",
                    className:
                      "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2",
                  },
                  [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className: "w-28 text-white text-base",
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
                                "flex items-center text-white whitespace-nowrap",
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
                React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2",
                  },
                  [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className:
                          "w-28 text-white text-base flex items-center",
                        htmlFor: "ownerName",
                      },
                      [
                        "车主姓名",
                        React.createElement(
                          "span",
                          { key: "required", className: "text-red-400 ml-1" },
                          "*"
                        ),
                      ]
                    ),
                    React.createElement("input", {
                      key: "input",
                      type: "text",
                      name: "ownerName",
                      id: "ownerName",
                      value: form.ownerName,
                      onChange: handleChange,
                      placeholder: "请输入车主姓名",
                      className:
                        "w-full px-4 py-2 text-white focus:outline-none bg-transparent",
                      required: true,
                    }),
                  ]
                ),
                renderInput(
                  "车主联系方式",
                  "ownerContact",
                  "text",
                  "请输入车主联系方式（选填）"
                ),
              ]
            ),
            renderEnergyType(),
            form.energyType === "汽油车" || form.energyType === "天然气车"
              ? React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2",
                  },
                  [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className:
                          "w-28 text-white text-base flex items-center",
                      },
                      [
                        "驱动类型",
                        React.createElement(
                          "span",
                          { key: "required", className: "text-red-400 ml-1" },
                          "*"
                        ),
                      ]
                    ),
                    React.createElement(
                      "div",
                      { key: "radios", className: "flex gap-4" },
                      ["两驱", "四驱"].map((type) =>
                        React.createElement(
                          "label",
                          {
                            key: type,
                            className: "flex items-center text-white",
                          },
                          [
                            React.createElement("input", {
                              key: "radio",
                              type: "radio",
                              name: "driveType",
                              value: type,
                              checked: form.driveType === type,
                              onChange: handleChange,
                              className: "mr-1",
                            }),
                            type,
                          ]
                        )
                      )
                    ),
                  ]
                )
              : form.energyType === "柴油车"
              ? React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center border-b-2 border-[#4c4cff] py-2 mb-2",
                  },
                  [
                    React.createElement(
                      "label",
                      {
                        key: "label",
                        className:
                          "w-28 text-white text-base flex items-center",
                      },
                      [
                        "排放标准",
                        React.createElement(
                          "span",
                          { key: "required", className: "text-red-400 ml-1" },
                          "*"
                        ),
                      ]
                    ),
                    React.createElement(
                      "div",
                      { key: "radios", className: "flex gap-4" },
                      ["国三", "国四", "国五", "国六"].map((type) =>
                        React.createElement(
                          "label",
                          {
                            key: type,
                            className: "flex items-center text-white",
                          },
                          [
                            React.createElement("input", {
                              key: "radio",
                              type: "radio",
                              name: "emissionStandard",
                              value: type,
                              checked: form.emissionStandard === type,
                              onChange: handleChange,
                              className: "mr-1",
                            }),
                            type,
                          ]
                        )
                      )
                    ),
                  ]
                )
              : null,
            form.plateFirstChar === "" ||
            form.plateRest.trim() === "" ||
            form.energyType.trim() === "" ||
            form.plateColor.trim() === ""
              ? React.createElement(
                  "div",
                  { key: "errorMsg", className: "text-red-400 mt-2" },
                  "请填写所有必填项"
                )
              : null,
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
                      "w-1/2 bg-gradient-to-r from-[#4FD1C5] to-[#319795] text-white py-3 rounded-lg hover:brightness-110 transition-all duration-300",
                  },
                  "返回"
                ),
                React.createElement(
                  "button",
                  {
                    key: "save",
                    type: "submit",
                    className:
                      "w-1/2 bg-gradient-to-r from-[#00C6FF] to-[#0072FF] text-white py-3 rounded-lg hover:brightness-110 transition-all duration-300",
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
