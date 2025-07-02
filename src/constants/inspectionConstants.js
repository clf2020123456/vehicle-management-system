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

  // 校验和校验
  let checksum = 0;
  for (let i = 0; i < 17; i++) {
    checksum = (checksum + receivedBytes[i]) & 0xff;
  }
  if (checksum !== receivedBytes[18]) return null;

  function getUint16(high, low) {
    return (high << 8) | low;
  }

  const HC = getUint16(receivedBytes[1], receivedBytes[2]);
  const CO = getUint16(receivedBytes[3], receivedBytes[4]) / 100;
  const CO2 = getUint16(receivedBytes[5], receivedBytes[6]) / 100;
  const O2 = getUint16(receivedBytes[7], receivedBytes[8]) / 100;
  const NO = getUint16(receivedBytes[9], receivedBytes[10]);
  const RPM = getUint16(receivedBytes[11], receivedBytes[12]);
  const oilTemp = getUint16(receivedBytes[13], receivedBytes[14]);
  const lambda = getUint16(receivedBytes[15], receivedBytes[16]) / 100;

  return { HC, CO, CO2, O2, NO, RPM, oilTemp, lambda };
}
