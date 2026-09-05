import { NextRequest, NextResponse } from "next/server";
import { influxClient } from "../../lib/influxdb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "24h";

    // 配置不同时间区间的范围和数据聚合的跨度
    const rangeConfig: Record<string, { interval: string; bin: string }> = {
      "1m": { interval: "'1 minute'", bin: "'4 seconds'" }, // 4秒上报一次，取原始数据
      "5m": { interval: "'5 minutes'", bin: "'12 seconds'" }, // 每3个采样点聚合
      "15m": { interval: "'15 minutes'", bin: "'32 seconds'" }, // 每8个采样点聚合
      "1h": { interval: "'1 hour'", bin: "'2 minutes'" }, // 每120秒聚合
      "3h": { interval: "'3 hours'", bin: "'6 minutes'" },
      "6h": { interval: "'6 hours'", bin: "'12 minutes'" },
      "12h": { interval: "'12 hours'", bin: "'24 minutes'" },
      "24h": { interval: "'24 hours'", bin: "'48 minutes'" },
    };

    const config = rangeConfig[range] || rangeConfig["24h"];

    const tableName = process.env.INFLUX_TABLE || "room_temp";

    // 统一使用聚合方案，确保不同区间的数据粒度不同
    const sql = `
        SELECT 
          date_bin(interval ${config.bin}, time, '1970-01-01T00:00:00Z'::timestamp) AS time, 
          ROUND(AVG(temperature)::numeric, 1) as temperature, 
          ROUND(AVG(humidity)::numeric, 1) as humidity, 
          ROUND(AVG(cputemp)::numeric, 1) as cputemp, 
          ROUND(AVG(lux)::numeric, 1) as lux
        FROM "${tableName}" 
        WHERE time > now() - interval ${config.interval}
          AND ("temperature" IS NOT NULL OR "humidity" IS NOT NULL OR "cputemp" IS NOT NULL OR "lux" IS NOT NULL)
        GROUP BY 1
        ORDER BY time DESC
        LIMIT 60
      `;

    const queryResult = await influxClient.query(sql);

    const data = [];
    // 官方 SDK 返回的是一个异步可迭代对象 (AsyncIterable)
    for await (const row of queryResult) {
      data.push({
        // 将毫秒时间戳转换为北京时间字符串
        time: new Date(row.time).toLocaleString("zh-CN", { hour12: false }),
        temperature: row.temperature ?? row.temp ?? 0,
        humidity: row.humidity ?? 0,
        cputemp: row.cputemp ?? 0,
        lux: row.lux ?? 0,
        beep: row.beep ?? false,
        led: row.led ?? false, // 聚合后如果缺失用默认值
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: data,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    // 如果数据表暂未创建，返回空数据而非 500 报错
    if (errorMsg.includes("not found") || errorMsg.includes("table")) {
      console.warn("InfluxDB table not found yet, returning empty data:", errorMsg);
      return NextResponse.json({ success: true, data: [] }, { status: 200 });
    }

    console.error("Error fetching data from InfluxDB:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch sensor data",
        error: errorMsg,
      },
      { status: 500 },
    );
  }
}
