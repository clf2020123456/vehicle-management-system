import React, { useState } from "react";

function RepairLevelRegister(props) {
  const [form, setForm] = useState({
    syncIM: false,
    plate: "",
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
    // 这里可以添加保存逻辑
    alert("保存成功");
  }

  function handleBack() {
    if (props.history && props.history.goBack) {
      props.history.goBack();
    } else if (window.history) {
      window.history.back();
    }
  }

  return React.createElement(
    "div",
    { className: "p-6 max-w-xl mx-auto bg-white rounded shadow" },
    React.createElement(
      "h2",
      { className: "text-xl font-bold mb-4" },
      "维修等级登记"
    ),
    React.createElement(
      "form",
      { onSubmit: handleSubmit },
      // 同步IM订单
      React.createElement(
        "div",
        { className: "mb-4 flex items-center" },
        React.createElement("input", {
          type: "checkbox",
          name: "syncIM",
          checked: form.syncIM,
          onChange: handleChange,
          id: "syncIM",
          className: "mr-2",
        }),
        React.createElement("label", { htmlFor: "syncIM" }, "同步创建IM订单")
      ),
      // 车牌号
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "车牌号"),
        React.createElement("input", {
          type: "text",
          name: "plate",
          value: form.plate,
          onChange: handleChange,
          placeholder: "请输入车牌号",
          className: "border p-2 w-full",
        })
      ),
      // 车辆识别码
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "车辆识别码"),
        React.createElement("input", {
          type: "text",
          name: "vin",
          value: form.vin,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 发动机号
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "发动机号"),
        React.createElement("input", {
          type: "text",
          name: "engineNo",
          value: form.engineNo,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 车型
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "车型"),
        React.createElement("input", {
          type: "text",
          name: "model",
          value: form.model,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 品牌
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "品牌"),
        React.createElement("input", {
          type: "text",
          name: "brand",
          value: form.brand,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 车辆出厂日期
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement(
          "label",
          { className: "block mb-1" },
          "车辆出厂日期"
        ),
        React.createElement("input", {
          type: "date",
          name: "factoryDate",
          value: form.factoryDate,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 使用性质
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "使用性质"),
        React.createElement("input", {
          type: "text",
          name: "usage",
          value: form.usage,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 环检报告号
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "环检报告号"),
        React.createElement("input", {
          type: "text",
          name: "inspectionNo",
          value: form.inspectionNo,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 年份
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "年份"),
        React.createElement("input", {
          type: "text",
          name: "year",
          value: form.year,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 里程
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "里程"),
        React.createElement("input", {
          type: "text",
          name: "mileage",
          value: form.mileage,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 能源类型
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "能源类型"),
        React.createElement(
          "div",
          { className: "flex gap-4" },
          ["汽油车", "柴油车", "天然气"].map((type) =>
            React.createElement(
              "label",
              { key: type, className: "flex items-center" },
              React.createElement("input", {
                type: "radio",
                name: "energyType",
                value: type,
                checked: form.energyType === type,
                onChange: handleChange,
                className: "mr-1",
              }),
              type
            )
          )
        )
      ),
      // 驱动类型
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "驱动类型"),
        React.createElement("input", {
          type: "text",
          name: "driveType",
          value: form.driveType,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 最大总质量
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "最大总质量"),
        React.createElement("input", {
          type: "text",
          name: "maxWeight",
          value: form.maxWeight,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 初次登记日期
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement(
          "label",
          { className: "block mb-1" },
          "初次登记日期"
        ),
        React.createElement("input", {
          type: "date",
          name: "firstRegisterDate",
          value: form.firstRegisterDate,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 发动机排量
      React.createElement(
        "div",
        { className: "mb-4" },
        React.createElement("label", { className: "block mb-1" }, "发动机排量"),
        React.createElement("input", {
          type: "text",
          name: "engineDisplacement",
          value: form.engineDisplacement,
          onChange: handleChange,
          className: "border p-2 w-full",
        })
      ),
      // 按钮
      React.createElement(
        "div",
        { className: "flex justify-between mt-6" },
        React.createElement(
          "button",
          {
            type: "button",
            onClick: handleBack,
            className: "bg-gray-300 px-4 py-2 rounded",
          },
          "返回"
        ),
        React.createElement(
          "button",
          {
            type: "submit",
            className: "bg-blue-500 text-white px-4 py-2 rounded",
          },
          "保存"
        )
      )
    )
  );
}

export default RepairLevelRegister;
