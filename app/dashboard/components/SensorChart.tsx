import ReactECharts from "echarts-for-react";
import { useMemo } from "react";
import { SensorData } from "./Dashboard";

interface SensorChartProps {
  data: SensorData[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}

export default function SensorChart({ data, t }: SensorChartProps) {
  const chartOption = useMemo(() => {
    return {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(9, 9, 14, 0.9)",
        borderColor: "rgba(255, 255, 255, 0.1)",
        textStyle: { color: "#e5e7eb" },
      },
      legend: {
        data: [
          t.roomTemp + " (°C)",
          t.humidity + " (%RH)",
          t.cpuTemp + " (°C)",
          t.lux + " (Lux)",
        ],
        top: 0,
        textStyle: { color: "#9ca3af" },
      },
      grid: {
        left: "3%",
        right: "9%",
        bottom: "3%",
        containLabel: true,
      },
      xAxis: {
        type: "time",
        boundaryGap: false,
        axisLine: { lineStyle: { color: "#2D2A4A" } },
        axisLabel: { color: "#6b7280" },
        splitLine: {
          show: true,
          lineStyle: { color: "rgba(255,255,255,0.03)" },
        },
      },
      yAxis: [
        {
          type: "value",
          name: "°C",
          nameTextStyle: { color: "#ef4444", fontWeight: "bold" },
          position: "left",
          axisLine: { show: true, lineStyle: { color: "#ef4444" } },
          axisLabel: { color: "#ef4444", formatter: "{value} °C" },
          splitLine: {
            lineStyle: { color: "rgba(255,255,255,0.05)", type: "dashed" },
          },
        },
        {
          type: "value",
          name: "%RH",
          min: 0,
          max: 100,
          interval: 25,
          nameTextStyle: { color: "#22d3ee", fontWeight: "bold" },
          position: "right",
          axisLine: { show: true, lineStyle: { color: "#22d3ee" } },
          axisLabel: {
            color: "#22d3ee",
            formatter: (val: number) => `${Math.round(val)}%`,
          },
          splitLine: { show: false },
        },
        {
          type: "value",
          name: "Lux",
          min: 0,
          nameTextStyle: { color: "#eab308", fontWeight: "bold" },
          position: "right",
          offset: 58,
          axisLine: { show: true, lineStyle: { color: "#eab308" } },
          axisLabel: {
            color: "#eab308",
            formatter: (val: number) => `${Math.round(val)} lx`,
          },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: t.roomTemp + " (°C)",
          type: "line",
          smooth: true,
          yAxisIndex: 0,
          itemStyle: { color: "#ef4444" },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(239, 68, 68, 0.25)" },
                { offset: 1, color: "rgba(239, 68, 68, 0.0)" },
              ],
            },
          },
          data: data.map((d) => [new Date(d.time).getTime(), d.temperature]),
        },
        {
          name: t.humidity + " (%RH)",
          type: "line",
          smooth: true,
          yAxisIndex: 1,
          itemStyle: { color: "#22d3ee" },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(34, 211, 238, 0.25)" },
                { offset: 1, color: "rgba(34, 211, 238, 0.0)" },
              ],
            },
          },
          data: data.map((d) => [new Date(d.time).getTime(), d.humidity ?? 0]),
        },
        {
          name: t.cpuTemp + " (°C)",
          type: "line",
          smooth: true,
          yAxisIndex: 0,
          itemStyle: { color: "#f97316" },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(249, 115, 22, 0.25)" },
                { offset: 1, color: "rgba(249, 115, 22, 0.0)" },
              ],
            },
          },
          data: data.map((d) => [new Date(d.time).getTime(), d.cputemp]),
        },
        {
          name: t.lux + " (Lux)",
          type: "line",
          smooth: true,
          yAxisIndex: 2,
          itemStyle: { color: "#eab308" },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(234, 179, 8, 0.25)" },
                { offset: 1, color: "rgba(234, 179, 8, 0.0)" },
              ],
            },
          },
          data: data.map((d) => [new Date(d.time).getTime(), d.lux]),
        },
      ],
    };
  }, [data, t]);

  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-gray-600 font-mono text-sm tracking-widest">
        AWAITING TELEMETRY...
      </div>
    );
  }

  return (
    <ReactECharts
      option={chartOption}
      style={{ height: "100%", width: "100%" }}
      opts={{ renderer: "canvas" }}
    />
  );
}
