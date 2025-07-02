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
  if (!receivedBytes || receivedBytes.length < 19) {
    console.warn("接收到数据长度不足:", receivedBytes?.length);
    return null;
  }
  // ⭐️ 打印包长度
  console.log("06包长度 = ", receivedBytes.length);

  console.log("收到字节:", receivedBytes);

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

  console.log("解析字段结果:", {
    HC,
    CO,
    CO2,
    O2,
    NO,
    RPM,
    oilTemp,
    lambdaRaw,
  });

  // 正确的校验和计算（拼接后累加）
  let checksum = 0x06; // 固定帧头
  const allValues = [HC, CO, CO2, O2, NO, RPM, oilTemp, lambdaRaw];
  for (const value of allValues) {
    checksum = (checksum + ((value >> 8) & 0xff) + (value & 0xff)) & 0xff;
  }

  const expectedChecksum = receivedBytes[18];
  if (checksum !== expectedChecksum) {
    console.warn(
      "校验和不一致！计算值:",
      checksum,
      "接收值:",
      expectedChecksum
    );
    // return null; // 可暂时注释调试
  }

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
