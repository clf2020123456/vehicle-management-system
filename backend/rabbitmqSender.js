const amqp = require("amqplib");

const RABBITMQ_CONFIG = {
  protocol: "amqp",
  hostname: "183.192.52.811", //  后面多增加了一个1 禁止真实部署
  port: 15672,
  username: "car-repair",
  password: "CR@123456",
  vhost: "car-repair",
};

const EXCHANGE_NAME = "M_INSPECTION";
const ROUTING_KEY = "M_INSPECTION";

let connection = null;
let channel = null;

async function connectRabbitMQ() {
  if (connection && channel) {
    return;
  }
  connection = await amqp.connect(RABBITMQ_CONFIG);
  channel = await connection.createChannel();
  await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });

  // 监听连接关闭，重置连接和通道变量
  connection.on("close", () => {
    console.warn("RabbitMQ 连接关闭");
    connection = null;
    channel = null;
  });

  connection.on("error", (err) => {
    // console.error("RabbitMQ 连接错误:", err);
    connection = null;
    channel = null;
  });
}

async function sendMessage(message) {
  try {
    await connectRabbitMQ();

    const msgString = JSON.stringify(message);
    console.log("发送到 117.144.93.12 的消息内容:", msgString);
    const msgBuffer = Buffer.from(msgString, "utf-8");
    const publishResult = channel.publish(
      EXCHANGE_NAME,
      ROUTING_KEY,
      msgBuffer
    );
    if (!publishResult) {
      console.warn("RabbitMQ publish returned false, message may be buffered");
    }

    return { success: true };
  } catch (error) {
    // console.error("Failed to send message to RabbitMQ:", error);
    // console.error(error.stack);
    return { success: false, error: error.message };
  }
}

module.exports = { sendMessage };
