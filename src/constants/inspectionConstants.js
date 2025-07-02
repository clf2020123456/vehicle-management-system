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
  if (!receivedBytes || receivedBytes.length < 19) return null;

  function getUint16(high, low) {
    return (high << 8) | low;
  }

  // 解码字段
  const HC = getUint16(receivedBytes[1], receivedBytes[2]);
  const CO = getUint16(receivedBytes[3], receivedBytes[4]);
  const CO2 = getUint16(receivedBytes[5], receivedBytes[6]);
  const O2 = getUint16(receivedBytes[7], receivedBytes[8]);
  const NO = getUint16(receivedBytes[9], receivedBytes[10]);
  const RPM = getUint16(receivedBytes[11], receivedBytes[12]);
  const oilTemp = getUint16(receivedBytes[13], receivedBytes[14]);
  const lambdaRaw = getUint16(receivedBytes[15], receivedBytes[16]);

  // 正确的校验和计算（拼接后累加）
  let checksum = 0x06; // 开头的固定标识字节
  const allValues = [HC, CO, CO2, O2, NO, RPM, oilTemp, lambdaRaw];
  for (const value of allValues) {
    checksum = (checksum + ((value >> 8) & 0xff) + (value & 0xff)) & 0xff;
  }

  // 对比校验和
  const expectedChecksum = receivedBytes[18];
  if (checksum !== expectedChecksum) return null;

  return {
    HC,
    CO: CO / 100,
    CO2: CO2 / 100,
    O2: O2 / 100,
    NO,
    RPM,
    oilTemp,
    lambda: lambdaRaw / 100,
  };
}
