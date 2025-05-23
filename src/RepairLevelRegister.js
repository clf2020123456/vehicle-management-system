import React, { useState } from "react";

function RepairLevelRegister(props) {
  const [form, setForm] = useState({
    syncIM: false,
    plate: "",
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
  });

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // 从localStorage读取当前登录用户手机号
    const loginUserPhone = localStorage.getItem("loginUser");
    const submitData = { ...form, phone: loginUserPhone };
    fetch("http://localhost:4000/api/repair-level-register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(submitData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert("保存成功");
        } else {
          alert("保存失败：" + (data.message || "未知错误"));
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
            // 同步IM订单
            React.createElement(
              "div",
              {
                key: "syncIM",
                className: "flex items-center mb-4",
              },
              [
                React.createElement("input", {
                  key: "input",
                  type: "checkbox",
                  name: "syncIM",
                  checked: form.syncIM,
                  onChange: handleChange,
                  id: "syncIM",
                  className: "mr-2",
                }),
                React.createElement(
                  "label",
                  {
                    key: "label",
                    htmlFor: "syncIM",
                    className: "text-gray-700",
                  },
                  "同步创建IM订单"
                ),
              ]
            ),
            React.createElement(
              "div",
              {
                key: "formGrid",
                className: "grid grid-cols-2 gap-x-4",
              },
              [
                renderInput("车牌号", "plate", "text", "请输入车牌号"),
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
                renderInput("车辆识别码", "vin"),
                renderInput("发动机号", "engineNo"),
                renderInput("车型", "model"),
                renderInput("品牌", "brand"),
                renderInput("车辆出厂日期", "factoryDate", "date"),
                renderInput("使用性质", "usage"),
                renderInput("环检报告号", "inspectionNo"),
                renderInput("年份", "year"),
                renderInput("里程", "mileage"),
                renderInput("驱动类型", "driveType"),
                renderInput("最大总质量", "maxWeight"),
                renderInput("初次登记日期", "firstRegisterDate", "date"),
                renderInput("发动机排量", "engineDisplacement"),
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
