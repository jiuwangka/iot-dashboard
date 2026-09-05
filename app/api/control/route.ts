import { NextResponse } from "next/server";
import mqtt from "mqtt";
import { Point } from "@influxdata/influxdb3-client";
import { influxClient } from "../../lib/influxdb";

// 控制指令载荷类型（仅保留 LED 控制）
interface ControlPayload {
  led: boolean;
}

// 独立封装的 MQTT 发出指令模块
function sendMqttCommand(payloadObj: ControlPayload): Promise<void> {
  return new Promise((resolve, reject) => {
    // 优先使用服务端专用 MQTT 凭据，若无则使用公用配置
    const host = process.env.MQTT_SERVER_HOST || process.env.NEXT_PUBLIC_MQTT_HOST!;
    const username = process.env.MQTT_SERVER_USER || process.env.NEXT_PUBLIC_MQTT_USER;
    const password = process.env.MQTT_SERVER_PASS || process.env.NEXT_PUBLIC_MQTT_PASS;
    const clientId = `mqtt_server_${Math.random().toString(16).slice(3)}`;

    const client = mqtt.connect(host, {
      clientId,
      clean: true,
      connectTimeout: 4000,
      username,
      password,
    });

    client.on("connect", () => {
      const payload = JSON.stringify(payloadObj);
      client.publish(
        "device/esp32s3/control",
        payload,
        { qos: 0, retain: false },
        (error) => {
          client.end(); // 确保发布后关闭连接
          if (error) {
            console.error("Publish error:", error);
            reject(new Error("Failed to publish message"));
          } else {
            resolve();
          }
        },
      );
    });

    client.on("error", (error) => {
      client.end();
      console.error("MQTT Connection error:", error);
      reject(new Error("Failed to connect to MQTT broker"));
    });
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (typeof body.led !== "boolean") {
      return NextResponse.json(
        { error: 'Invalid payload, expected {"led": boolean}' },
        { status: 400 },
      );
    }

    // 1. 尝试写入 InfluxDB 记录操作状态做审计溯源
    try {
      const database = process.env.INFLUX_DATABASE || "iot_data";
      const pointLed = Point.measurement("web_control_led")
        .setTag("device_id", "web_control")
        .setTimestamp(new Date())
        .setBooleanField("led", body.led);

      await influxClient.write([pointLed], database);
      console.log(`Command (led: ${body.led}) written to InfluxDB successfully!`);
    } catch (dbError) {
      console.warn("InfluxDB control record write warning (proceeding):", dbError);
    }

    // 2. 发送 MQTT 消息下达控制命令
    try {
      await sendMqttCommand({ led: body.led });
      return NextResponse.json({
        success: true,
        message: "Command published via MQTT successfully",
      });
    } catch (mqttError) {
      console.error("Error sending MQTT command:", mqttError);
      return NextResponse.json(
        { error: "Failed to send MQTT network command to device" },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
