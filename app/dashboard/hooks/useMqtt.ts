import { useState, useEffect, useRef } from "react";
import mqtt, { MqttClient } from "mqtt";
import { SensorData } from "../components/Dashboard";

export default function useMqtt(onMessage?: (data: SensorData) => void) {
  const [client, setClient] = useState<MqttClient | null>(null);
  const [payload, setPayload] = useState<SensorData | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const host = process.env.NEXT_PUBLIC_MQTT_HOST!;
    const username = process.env.NEXT_PUBLIC_MQTT_USER!;
    const password = process.env.NEXT_PUBLIC_MQTT_PASS!;
    const mqttOption = {
      clean: true,
      connectTimeout: 4000,
      // 客户端 ID 添加随机数避免冲突导致频繁下线
      clientId: "web_" + Math.random().toString(16).substring(2, 8),
      username: username,
      password: password,
    };

    const mqttClient = mqtt.connect(host, mqttOption);

    mqttClient.on("connect", () => {
      console.log("MQTT 已连接");
      setClient(mqttClient);
      mqttClient.subscribe("device/esp32s3/data", { qos: 0 });
    });

    mqttClient.on("message", (topic, message) => {
      if (topic === "device/esp32s3/data") {
        try {
          const data = JSON.parse(message.toString());

          // 如果没有带时间戳，自动打上当前时间
          const parsedPayload: SensorData = {
            time: data.time || new Date().toISOString(),
            temperature:
              typeof data.temperature === "number"
                ? data.temperature
                : Number(data.temperature) || 0,
            humidity:
              typeof data.humidity === "number"
                ? data.humidity
                : Number(data.humidity) || 0,
            cputemp:
              typeof data.cputemp === "number"
                ? data.cputemp
                : Number(data.cputemp) || 0,
            lux:
              typeof data.lux === "number" ? data.lux : Number(data.lux) || 0,
            beep: data.beep ?? false,
            led: data.led ?? false,
          };

          setPayload(parsedPayload);
          setIsOnline(true);
          if (onMessageRef.current) {
            onMessageRef.current(parsedPayload);
          }

          // 如果有数据说明在线，设置一个超时机制：10 秒内没有收到新数据则认为不在线
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          timeoutRef.current = setTimeout(() => {
            setIsOnline(false);
          }, 10000);
        } catch (err) {
          console.error("MQTT 消息解析失败:", err);
        }
      }
    });

    mqttClient.on("offline", () => setIsOnline(false));
    mqttClient.on("close", () => setIsOnline(false));
    mqttClient.on("error", (err) => {
      console.error("MQTT 连接错误:", err);
      setIsOnline(false);
    });

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      mqttClient.end();
    };
  }, []);

  return { client, payload, isOnline };
}
