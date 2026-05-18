import { InfluxDBClient } from "@influxdata/influxdb3-client";

// 保证在开发环境下 Next.js 热更新 (HMR) 不会重复创建多个客户端导致连接问题
const globalForInflux = global as unknown as { influxClient: InfluxDBClient };

export const influxClient =
  globalForInflux.influxClient ||
  new InfluxDBClient({
    host: process.env.INFLUX_URL || "",
    token: process.env.INFLUX_TOKEN || "",
    database: process.env.INFLUX_DATABASE || "iot_data",
  });

if (process.env.NODE_ENV !== "production") {
  globalForInflux.influxClient = influxClient;
}
