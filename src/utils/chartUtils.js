import Chart from "chart.js/auto";

const descriptions = {
  CO: "一氧化碳浓度 (% v/v)",
  HC: "碳氢化合物浓度 (ppm)",
  NO: "氮氧化物浓度 (ppm)",
  CO2: "二氧化碳浓度 (% v/v)",
  O2: "氧气浓度 (% v/v)",
  λ: "空燃比（1 = 理论空燃比）",
};

/**
 * 创建雷达图并返回图片的Base64字符串
 * @param {Object} data - 数据对象，键为指标名，值为数值
 * @param {string} title - 图表标题
 * @returns {Promise<string>} - 返回Promise，resolve为Base64图片字符串
 */
export const createRadarChart = (data, title) => {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext("2d");

      const chart = new Chart(ctx, {
        type: "radar",
        data: {
          labels: Object.keys(data).map(
            (key) => `${key} (${descriptions[key] || key})`
          ),
          datasets: [
            {
              label: title,
              data: Object.values(data).map((v) => (v === "" ? 0 : Number(v))),
              fill: true,
              backgroundColor: "rgba(54, 162, 235, 0.2)",
              borderColor: "rgb(54, 162, 235)",
              pointBackgroundColor: "rgb(54, 162, 235)",
              pointBorderColor: "#fff",
              pointHoverBackgroundColor: "#fff",
              pointHoverBorderColor: "rgb(54, 162, 235)",
            },
          ],
        },
        options: {
          scales: {
            r: {
              angleLines: { display: true },
              suggestedMin: 0,
              suggestedMax: 10,
              ticks: { stepSize: 1 },
            },
          },
          plugins: {
            title: {
              display: true,
              text: title,
              font: { size: 16 },
            },
            legend: { display: false },
          },
          responsive: false,
          animation: false,
        },
      });

      // 等待图表绘制完成
      setTimeout(() => {
        try {
          resolve(canvas.toDataURL("image/png"));
        } catch (err) {
          reject(err);
        } finally {
          chart.destroy();
        }
      }, 500);
    } catch (err) {
      reject(err);
    }
  });
};
