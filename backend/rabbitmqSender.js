const amqp = require("amqplib");

const RABBITMQ_CONFIG = {
  protocol: "amqp",
  hostname: "117.144.93.12",
  port: 15672,
  username: "car-repair",
  password: "CR@123456",
  vhost: "car-repair",
};

const EXCHANGE_NAME = "M_INSPECTION";
const ROUTING_KEY = "M_INSPECTION";

async function sendMessage(message) {
  try {
    const connection = await amqp.connect(RABBITMQ_CONFIG);
    const channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });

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

    await channel.close();
    await connection.close();

    return { success: true };
  } catch (error) {
    console.error("Failed to send message to RabbitMQ:", error);
    console.error(error.stack);
    return { success: false, error: error.message };
  }
}

module.exports = { sendMessage };
