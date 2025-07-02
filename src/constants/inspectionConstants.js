export const descriptions = {
  CO: "一氧化碳浓度 (% v/v)",
  HC: "碳氢化合物浓度 (ppm)",
  NO: "氮氧化物浓度 (ppm)",
  CO2: "二氧化碳浓度 (% v/v)",
  O2: "氧气浓度 (% v/v)",
  λ: "空燃比（1 = 理论空燃比）",
};

export const defaultFields = {
  plate: "",
  vin: "",
  engine: "",
  model: "",
  year: "",
  mileage: "",
  energy: "",
  drive: "",
};

export function parseInspectionData(receivedBytes) {
  // —— 1. 严格 18 字节包 ——
  if (!receivedBytes || receivedBytes.length !== 18) {
    console.warn("收到数据不是严格18字节包:", receivedBytes?.length);
    return null;
  }
  // —— 2. 必须以 0x06 开头 ——
  if (receivedBytes[0] !== 0x06) {
    console.warn("包头不是0x06，实际:", receivedBytes[0]);
    return null;
  }

  // 解析有符号 16 位整数
  function getInt16(high, low) {
    const val = (high << 8) | low;
    return val & 0x8000 ? val - 0x10000 : val;
  }

  // 字段解码
  const HC_raw = getInt16(receivedBytes[1], receivedBytes[2]); // ppm ×10⁻⁶
  const CO_raw = getInt16(receivedBytes[3], receivedBytes[4]); // % ×100
  const CO2_raw = getInt16(receivedBytes[5], receivedBytes[6]); // % ×100
  const O2_raw = getInt16(receivedBytes[7], receivedBytes[8]); // % ×100
  const NO_raw = getInt16(receivedBytes[9], receivedBytes[10]); // ppm
  const RPM = getInt16(receivedBytes[11], receivedBytes[12]);
  const oilTemp = getInt16(receivedBytes[13], receivedBytes[14]);
  const lambdaRaw = getInt16(receivedBytes[15], receivedBytes[16]);

  // —— 3. 校验和：只用低 8 位，放在索引 17 ——
  let checksum = 0x06;
  const allRaw = [
    HC_raw,
    CO_raw,
    CO2_raw,
    O2_raw,
    NO_raw,
    RPM,
    oilTemp,
    lambdaRaw,
  ];
  for (const v of allRaw) {
    // 把每个 raw 拆成高低字节累加
    checksum = (checksum + ((v >> 8) & 0xff) + (v & 0xff)) & 0xff;
  }
  const expectedCS = receivedBytes[17];
  if (checksum !== expectedCS) {
    console.warn(
      `校验和错误，计算=${checksum.toString(16)}, 接收=${expectedCS.toString(
        16
      )}`
    );
    // return null; // 如需严格可打开
  }

  // 按单位转换后返回
  return {
    HC: HC_raw * 1e-6, // ppm → 实际值
    CO: CO_raw / 100,
    CO2: CO2_raw / 100,
    O2: O2_raw / 100,
    NO: NO_raw,
    RPM,
    oilTemp,
    lambda: lambdaRaw / 100,
  };
}
