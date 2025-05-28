import React, { useState, useEffect } from "react";

const defaultFields = {
  plate: "",
  vin: "",
  engine: "",
  model: "",
  year: "",
  mileage: "",
  energy: "",
  drive: "",
};

const dieselSteps = [
  { code: "1", stage: "提示吹拂重踩油门三次", tip: "🔊「请重复踩油门三次」" },
  { code: "2", stage: "插入采样探头", tip: "🔊「请插入采样探头并确认」" },
  {
    code: "3",
    stage: "采样探头确认后倒计时",
    tip: "🔊「采样探头确认成功，准备中，请稍候」",
  },
  {
    code: "4",
    stage: "第一次检测开始",
    tip: "🔊「第一次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "5", stage: "第一次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "6",
    stage: "第一次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "7",
    stage: "第二次检测开始",
    tip: "🔊「第二次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "8", stage: "第二次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "9",
    stage: "第二次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "10",
    stage: "第三次检测开始",
    tip: "🔊「第三次检测开始，请深踩油门至最低，保持 3 秒」",
  },
  { code: "11", stage: "第三次检测松油门", tip: "🔊「请松开油门」" },
  {
    code: "12",
    stage: "第三次检测结束倒计时",
    tip: "🔊「数据生成中，请等待十秒」",
  },
  {
    code: "13",
    stage: "检测结果播报",
    tip: "🔊「柴油车检测完成，排放数据已生成，请查看报告」",
  },
];

const gasolineSteps = [
  { code: "1", stage: "开始检测前倒计时", tip: "🔊「检测即将开始，请准备」" },
  { code: "2", stage: "按钮确认", tip: "🔊「请按下确认按钮，开始检测准备」" },
  {
    code: "3",
    stage: "设备进入自检流程",
    tip: "🔊「设备正在进行自检，请稍候」",
  },
  {
    code: "4",
    stage: "判断是否异常",
    tip: "🔊「正在判断数据是否异常，请稍候」",
  },
  {
    code: "5",
    stage: "若异常，提示调零",
    tip: "🔊「检测异常，请进行调零操作」",
  },
  { code: "6", stage: "插入取样枪提示", tip: "🔊「请插入取样枪并按下确认键」" },
  {
    code: "7",
    stage: "准备高怠速检测",
    tip: "🔊「准备进行高怠速工况检测，请等待」",
  },
  {
    code: "8",
    stage: "提示加速至高怠速转速",
    tip: "🔊「请将发动机转速提升至2500到3500转，保持稳定转速」",
  },
  {
    code: "9",
    stage: "高怠速检测开始（含报时）",
    tip: "🔊「高怠速检测开始，请保持稳定转速」🔊「剩余20秒，请继续保持转速」🔊「剩余10秒，请继续保持转速」🔊「高怠速检测完成」",
  },
  {
    code: "10",
    stage: "高怠速检测结束，松油门",
    tip: "🔊「检测结束，请松开油门，转速降至怠速状态」",
  },
  {
    code: "11",
    stage: "低怠速检测开始（含报时）",
    tip: "🔊「正在进行低怠速检测，请保持怠速状态」🔊「剩余20秒，请继续保持怠速」🔊「剩余10秒，请继续保持怠速」🔊「低怠速检测完成」",
  },
  {
    code: "12",
    stage: "检测完成，拔出取样枪",
    tip: "🔊「检测完成，请拔出取样枪」",
  },
  {
    code: "13",
    stage: "显示不合格窗口",
    tip: "🔊「检测未通过，请查看不合格项目」",
  },
  { code: "14", stage: "显示合格结果", tip: "🔊「检测合格，请查看检测报告」" },
  {
    code: "15",
    stage: "朗读报告结果（自动）",
    tip: "🔊「本次检测结果如下：碳氢化合物为 xx，一氧化碳为 xx，氮氧化物为 xx，车辆检测合格／不合格」🔊（附加检测说明 100～300 字）",
  },
  {
    code: "16",
    stage: "自动发送关机命令前提醒",
    tip: "🔊「检测结束，30秒后系统将自动关闭采样泵，请勿进行人为干预，这是自动化的过程」",
  },
];

const InspectionList = () => {
  const [selectedTab, setSelectedTab] = useState("before");
  const [plateOptions, setPlateOptions] = useState([]);
  const [selectedPlate, setSelectedPlate] = useState("");
  const [fieldsBefore, setFieldsBefore] = useState({ ...defaultFields });
  const [fieldsAfter, setFieldsAfter] = useState({ ...defaultFields });

  // modal 状态
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 声音开关，默认开启
  const [soundEnabled, setSoundEnabled] = useState(true);

  // 语音播报
  const [voiceList, setVoiceList] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // 加载 voice 列表并选定音色
  useEffect(() => {
    function updateVoices() {
      const voices = window.speechSynthesis
        ? window.speechSynthesis.getVoices()
        : [];
      setVoiceList(voices);
      // 优先选用 zh-CN 且女声
      let zhVoices = voices.filter(
        (v) =>
          v.lang === "zh-CN" ||
          v.lang === "zh_CN" ||
          v.lang?.toLowerCase().startsWith("zh")
      );
      // 优先女声
      let femaleVoice =
        zhVoices.find(
          (v) =>
            v.name.includes("女") ||
            v.name.toLowerCase().includes("female") ||
            v.name.includes("Google 普通话") ||
            v.name.includes("Microsoft Huihui")
        ) ||
        zhVoices[0] ||
        voices[0];
      setSelectedVoice(femaleVoice || null);
    }
    updateVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!showModal) return;
    if (!soundEnabled) return;
    // 获取当前 tip 内容
    const energy =
      selectedTab === "before" ? fieldsBefore.energy : fieldsAfter.energy;
    let tip = "";
    if (energy === "汽油车") {
      tip = gasolineSteps[currentStep]?.tip || "";
    } else {
      tip = dieselSteps[currentStep]?.tip || "";
    }
    // 拆分多条提示
    const tips = tip
      .split("🔊")
      .map((t) => t.trim())
      .filter(Boolean);
    // 停止前一次朗读
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      // 依次朗读每条提示
      let idx = 0;
      function speakNext() {
        if (idx >= tips.length) return;
        const utter = new window.SpeechSynthesisUtterance(tips[idx]);
        utter.lang = "zh-CN";
        utter.rate = 1;
        if (selectedVoice) {
          utter.voice = selectedVoice;
        }
        utter.onend = () => {
          idx++;
          speakNext();
        };
        window.speechSynthesis.speak(utter);
      }
      speakNext();
    }
  }, [
    showModal,
    currentStep,
    selectedTab,
    fieldsBefore.energy,
    fieldsAfter.energy,
    selectedVoice,
    soundEnabled,
  ]);

  const handleTabChange = (tab) => setSelectedTab(tab);

  const handlePlateChange = (e) => {
    const plate = e.target.value;
    setSelectedPlate(plate);
    // 请求后端接口获取 repairlevels 数据
    fetch(`/api/repair-levels?plate=${encodeURIComponent(plate)}`)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP ${res.status}: ${text}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("repair-levels 接口返回数据:", data);
        if (data.success && data.data && data.data.length > 0) {
          const latest = data.data[0];
          // 填充检测信息字段
          const baseFields = {
            plate: latest.plate || "",
            vin: latest.vin || "",
            engine: latest.engineNo || "",
            model: latest.model || "",
            year: latest.year || "",
            mileage: latest.mileage || "",
            energy: latest.energyType || "",
            drive: latest.driveType || "",
          };
          setFieldsBefore(baseFields);
          setFieldsAfter(baseFields);
        } else {
          // 无数据时清空字段
          setFieldsBefore((prev) => ({ ...defaultFields, plate }));
          setFieldsAfter((prev) => ({ ...defaultFields, plate }));
        }
      })
      .catch((err) => {
        console.error("获取维修登记数据失败:", err);
        setFieldsBefore((prev) => ({ ...defaultFields, plate }));
        setFieldsAfter((prev) => ({ ...defaultFields, plate }));
      });
  };

  // 组件加载时请求车牌列表
  const API_BASE = "http://localhost:4000";

  useEffect(() => {
    fetch(`${API_BASE}/api/plates`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (data.success && data.data) {
          setPlateOptions(data.data);
          if (data.data.length > 0) {
            setSelectedPlate(data.data[0].plate);
            handlePlateChange({ target: { value: data.data[0].plate } });
          }
        }
      })
      .catch((err) => {
        console.error("获取车牌列表失败:", err);
      });
  }, []);

  const handleFieldChange = (tab, field, value) => {
    if (tab === "before") {
      setFieldsBefore((prev) => ({ ...prev, [field]: value }));
    } else {
      setFieldsAfter((prev) => ({ ...prev, [field]: value }));
    }
  };

  const renderFields = (fields, tab) => (
    <div className="space-y-4">
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车牌号：</label>
        <input
          type="text"
          value={fields.plate}
          readOnly
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">VIN：</label>
        <input
          type="text"
          value={fields.vin}
          onChange={(e) => handleFieldChange(tab, "vin", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">发动机号：</label>
        <input
          type="text"
          value={fields.engine}
          onChange={(e) => handleFieldChange(tab, "engine", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">车型：</label>
        <input
          type="text"
          value={fields.model}
          onChange={(e) => handleFieldChange(tab, "model", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">年份：</label>
        <input
          type="text"
          value={fields.year}
          onChange={(e) => handleFieldChange(tab, "year", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">行驶里程：</label>
        <input
          type="text"
          value={fields.mileage}
          onChange={(e) => handleFieldChange(tab, "mileage", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">能源类型：</label>
        <div className="flex space-x-4 whitespace-nowrap">
          <label className="flex items-center">
            <input
              type="radio"
              name={`energy-${tab}`}
              value="柴油车"
              checked={fields.energy === "柴油车"}
              onChange={() => handleFieldChange(tab, "energy", "柴油车")}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-gray-700">柴油车</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name={`energy-${tab}`}
              value="汽油车"
              checked={fields.energy === "汽油车"}
              onChange={() => handleFieldChange(tab, "energy", "汽油车")}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-gray-700">汽油车</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name={`energy-${tab}`}
              value="天然气车"
              checked={fields.energy === "天然气车"}
              onChange={() => handleFieldChange(tab, "energy", "天然气车")}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-gray-700">天然气车</span>
          </label>
        </div>
      </div>
      <div className="flex items-center">
        <label className="w-24 text-gray-700 font-medium">驱动类型：</label>
        <input
          type="text"
          value={fields.drive}
          onChange={(e) => handleFieldChange(tab, "drive", e.target.value)}
          className="w-64 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部背景 */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-500 h-[40%] w-full"></div>
      {/* 内容卡片 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white shadow-md rounded-lg p-10 w-[480px]">
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-8">
            检测信息
          </h2>
          {/* 选择车牌 */}
          <div className="mb-6 flex flex-row items-center justify-center space-x-4">
            <label
              className="text-gray-700 text-base font-medium"
              htmlFor="plate-select"
              style={{ whiteSpace: "nowrap" }}
            >
              选择车牌
            </label>
            <select
              id="plate-select"
              value={selectedPlate}
              onChange={handlePlateChange}
              className="w-60 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              {plateOptions.map((option) => (
                <option
                  key={`${option.plate}-${option.plateColor}`}
                  value={option.plate}
                >
                  {option.plate}{" "}
                  {option.plateColor ? `(${option.plateColor})` : ""}
                </option>
              ))}
            </select>
          </div>
          {/* tab 切换 */}
          <div className="flex justify-center mb-6">
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ${
                selectedTab === "before"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("before")}
            >
              治理前检测
            </button>
            <button
              className={`px-6 py-2 rounded-t-lg font-semibold text-base ml-2 ${
                selectedTab === "after"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => handleTabChange("after")}
            >
              治理后检测
            </button>
          </div>
          {/* tab 内容 */}
          <div className="bg-gray-50 border border-gray-200 rounded-b-lg p-6">
            {selectedTab === "before"
              ? renderFields(fieldsBefore, "before")
              : renderFields(fieldsAfter, "after")}
          </div>
          {/* 操作按钮 */}
          <div className="flex justify-between mt-8">
            <button
              onClick={() =>
                window.history.length > 1
                  ? window.history.back()
                  : (window.location.href = "/")
              }
              className="px-8 py-3 bg-white border border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200"
            >
              返回
            </button>
            <button
              onClick={() => {
                const energy =
                  selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy;
                if (
                  energy === "柴油车" ||
                  energy === "汽油车" ||
                  energy === "天然气车"
                ) {
                  setShowModal(true);
                  setCurrentStep(0);
                } else {
                  // 其他能源类型可在此扩展
                }
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200"
            >
              开始检测
            </button>
          </div>
        </div>
      </div>
      {/* 检测步骤 Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-8 w-[480px] relative">
            <h3 className="text-xl font-bold mb-4 text-center">
              {(selectedTab === "before"
                ? fieldsBefore.energy
                : fieldsAfter.energy) === "汽油车"
                ? "汽油车检测步骤"
                : (selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy) === "天然气车"
                ? "天然气车检测步骤"
                : "柴油车检测步骤"}
            </h3>
            {/* 声音开关 */}
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="sound-switch"
                checked={soundEnabled}
                onChange={() => setSoundEnabled((prev) => !prev)}
                className="form-checkbox h-4 w-4 text-blue-600"
              />
              <label
                htmlFor="sound-switch"
                className="ml-2 text-gray-700 select-none"
              >
                朗读声音 {soundEnabled ? "开" : "关"}
              </label>
            </div>
            <table className="w-full mb-6 border">
              <thead>
                <tr>
                  <th className="border px-2 py-1">步骤编号</th>
                  <th className="border px-2 py-1">操作阶段</th>
                  <th className="border px-2 py-1">语音提示内容</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-2 py-1 text-center">
                    {(selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "汽油车" ||
                    (selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "天然气车"
                      ? gasolineSteps[currentStep].code
                      : dieselSteps[currentStep].code}
                  </td>
                  <td className="border px-2 py-1">
                    {(selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "汽油车" ||
                    (selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "天然气车"
                      ? gasolineSteps[currentStep].stage
                      : dieselSteps[currentStep].stage}
                  </td>
                  <td className="border px-2 py-1">
                    {(selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "汽油车" ||
                    (selectedTab === "before"
                      ? fieldsBefore.energy
                      : fieldsAfter.energy) === "天然气车"
                      ? gasolineSteps[currentStep].tip
                      : dieselSteps[currentStep].tip}
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="flex justify-between">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                关闭
              </button>
              <div className="flex space-x-2">
                {currentStep > 0 && (
                  <button
                    onClick={() =>
                      setCurrentStep((prev) => Math.max(prev - 1, 0))
                    }
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    上一步
                  </button>
                )}
                {(
                  (selectedTab === "before"
                    ? fieldsBefore.energy
                    : fieldsAfter.energy) === "汽油车"
                    ? currentStep < gasolineSteps.length - 1
                    : currentStep < dieselSteps.length - 1
                ) ? (
                  <button
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    下一步
                  </button>
                ) : (
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    完成
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectionList;
