import { NextResponse } from "next/server";
import mqtt from "mqtt";
import { Point } from "@influxdata/influxdb3-client";
import { influxClient } from "../../lib/influxdb";

// 控制指令载荷类型
interface ControlPayload {
  led?: boolean;
  beep?: boolean;
  str?: string;
}

// 独立封装的 MQTT 发出指令模块
function sendMqttCommand(payloadObj: ControlPayload): Promise<void> {
  return new Promise((resolve, reject) => {
    const host = process.env.NEXT_PUBLIC_MQTT_HOST!;
    const username = process.env.NEXT_PUBLIC_MQTT_USER;
    const password = process.env.NEXT_PUBLIC_MQTT_PASS;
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
        "device/stm32/control",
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
    const hasLed = typeof body.led === "boolean";
    const hasBeep = typeof body.beep === "boolean";
    const hasStr = typeof body.str === "string";

    if (!hasLed && !hasBeep && !hasStr) {
      return NextResponse.json(
        {
          error:
            'Invalid payload, expected {"led": boolean}, {"beep": boolean}, or {"str": string}',
        },
        { status: 400 },
      );
    }

    // 1. 先写入 InfluxDB 记录操作状态，确保溯源可靠
    try {
      const database = process.env.INFLUX_DATABASE || "iot_data";
      const points = [];

      if (hasLed) {
        const pointLed = Point.measurement("web_control_led")
          .setTag("device_id", "web_control")
          .setTimestamp(new Date())
          .setBooleanField("led", body.led);
        points.push(pointLed);
      }

      if (hasBeep) {
        const pointBeep = Point.measurement("web_control_beep")
          .setTag("device_id", "web_control")
          .setTimestamp(new Date())
          .setBooleanField("beep", body.beep);
        points.push(pointBeep);
      }

      if (hasStr) {
        const pointStr = Point.measurement("web_control_str")
          .setTag("device_id", "web_control")
          .setTimestamp(new Date())
          .setStringField("str", body.str);
        points.push(pointStr);
      }

      // 将控制指令先持久化写入数据库
      await influxClient.write(points, database);
      console.log(
        `Command (${JSON.stringify(body)}) written to InfluxDB successfully!`,
      );
    } catch (dbError) {
      console.error("Error writing data to InfluxDB:", dbError);
      return NextResponse.json(
        { error: "Failed to record operation in database" },
        { status: 500 },
      );
    }

    // 2. 只有写入成功后，才发送 MQTT 消息下达控制命令
    try {
      await sendMqttCommand(body);
      return NextResponse.json({
        success: true,
        message: "Command recorded in DB and published via MQTT successfully",
      });
    } catch (mqttError) {
      console.error("Error sending MQTT command:", mqttError);
      return NextResponse.json(
        { error: "Recorded in DB but failed to send MQTT network command" },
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
