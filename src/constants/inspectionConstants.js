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
  return {
    HC: getUint16(receivedBytes[1], receivedBytes[2]),
    CO: getUint16(receivedBytes[3], receivedBytes[4]),
    CO2: getUint16(receivedBytes[5], receivedBytes[6]),
    O2: getUint16(receivedBytes[7], receivedBytes[8]),
    NO: getUint16(receivedBytes[9], receivedBytes[10]),
    RPM: getUint16(receivedBytes[11], receivedBytes[12]),
    oilTemp: getUint16(receivedBytes[13], receivedBytes[14]),
    lambda: getUint16(receivedBytes[15], receivedBytes[16]),
  };
}
