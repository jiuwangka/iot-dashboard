import { NextRequest, NextResponse } from "next/server";
import { influxClient } from "../../lib/influxdb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "24h";

    // 配置不同时间区间的范围和数据聚合的跨度(为了返回约 30 条数据)
    const rangeConfig: Record<string, { interval: string; bin: string }> = {
      "1m": { interval: "'1 minute'", bin: "'2 seconds'" },
      "5m": { interval: "'5 minute'", bin: "'10 seconds'" },
      "15m": { interval: "'15 minute'", bin: "'30 seconds'" },
      "1h": { interval: "'1 hour'", bin: "'2 minute'" },
      "3h": { interval: "'3 hour'", bin: "'6 minute'" },
      "6h": { interval: "'6 hour'", bin: "'12 minute'" },
      "12h": { interval: "'12 hour'", bin: "'24 minute'" },
      "24h": { interval: "'24 hour'", bin: "'48 minute'" },
    };

    const config = rangeConfig[range] || rangeConfig["24h"];
    const isShortRange = ["1m", "5m", "15m", "1h"].includes(range);

    // 混合方案：短时间范围查询原始数据，长时间范围查询聚合数据
    const sql = isShortRange
      ? `
        SELECT time, temp, cputemp, lux
        FROM "room_temp" 
        WHERE time > now() - interval ${config.interval}
          AND ("temp" IS NOT NULL OR "cputemp" IS NOT NULL OR "lux" IS NOT NULL)
        ORDER BY time DESC
        LIMIT 100
      `
      : `
        SELECT 
          date_bin(interval ${config.bin}, time, '1970-01-01T00:00:00Z'::timestamp) AS time, 
          ROUND(AVG(temp)::numeric, 1) as temp, 
          ROUND(AVG(cputemp)::numeric, 1) as cputemp, 
          ROUND(AVG(lux)::numeric, 1) as lux
        FROM "room_temp" 
        WHERE time > now() - interval ${config.interval}
          AND ("temp" IS NOT NULL OR "cputemp" IS NOT NULL OR "lux" IS NOT NULL)
        GROUP BY 1
        ORDER BY time DESC
      `;

    const queryResult = await influxClient.query(sql);

    const data = [];
    // 官方 SDK 返回的是一个异步可迭代对象 (AsyncIterable)
    for await (const row of queryResult) {
      data.push({
        // 将毫秒时间戳转换为北京时间字符串
        time: new Date(row.time).toLocaleString("zh-CN", { hour12: false }),
        temperature: row.temp ?? 0,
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
    console.error("Error fetching data from InfluxDB:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch sensor data",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
