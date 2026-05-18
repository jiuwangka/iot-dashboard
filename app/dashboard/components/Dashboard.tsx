"use client";

import { useEffect, useState } from "react";
import SensorChart from "./SensorChart";
import Header from "./Header";
import StatCards from "./StatCards";
import LedControl from "./LedControl";
import useMqtt from "../hooks/useMqtt";
import { locales, Lang } from "../locales";

export interface SensorData {
  time: string;
  temperature: number;
  cputemp: number;
  lux: number;
  beep?: boolean;
  led?: boolean | number;
}

export default function Dashboard() {
  const [historyData, setHistoryData] = useState<SensorData[]>([]);
  const [realtimeData, setRealtimeData] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("1h");
  const [viewMode, setViewMode] = useState<"realtime" | "history">("realtime");
  const [lang, setLang] = useState<Lang>("zh"); // 默认中文

  const handleMqttMessage = (data: SensorData) => {
    setRealtimeData((prev) => {
      const updated = [...prev, data];
      return updated.length > 30 ? updated.slice(updated.length - 30) : updated;
    });
  };

  const { payload: mqttPayload, isOnline } = useMqtt(handleMqttMessage);

  useEffect(() => {
    const fetchHistoryData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/sensors?range=${timeRange}`);
        const resJson = await res.json();
        const data: SensorData[] = resJson.data || [];

        const sortedData = data.sort(
          (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
        );
        setHistoryData(sortedData.slice(-30));

        if (realtimeData.length === 0 && sortedData.length > 0) {
          setRealtimeData([sortedData[sortedData.length - 1]]);
        }
      } catch (error) {
        console.error("历史数据获取失败:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange]);

  const displayData = viewMode === "realtime" ? realtimeData : historyData;
  const latestData =
    mqttPayload ||
    (historyData.length > 0 ? historyData[historyData.length - 1] : null);

  const t = locales[lang];

  if (loading && historyData.length === 0 && realtimeData.length === 0) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0d0d14]">
        <div className="text-[#a78bfa] animate-pulse font-mono tracking-widest text-sm text-center">
          {t.init}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0d0d14] p-4 md:p-8 font-sans text-gray-200">
      <div className="mx-auto max-w-7xl space-y-6">
        <Header
          isOnline={isOnline}
          latestData={latestData}
          lang={lang}
          setLang={setLang}
          t={t}
        />

        <div className="space-y-6 mt-8">
          <StatCards isOnline={isOnline} latestData={latestData} t={t} />
          <LedControl isOnline={isOnline} latestData={latestData} lang={lang} />
        </div>

        <div className="rounded-xl bg-[#14141f] p-6 shadow-2xl border border-white/5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-base font-bold text-gray-100 tracking-wide">
                {t.metrics}
              </h2>
              <div className="flex rounded-md p-1 bg-[#09090e] border border-white/5 mt-1 md:mt-0">
                <button
                  onClick={() => setViewMode("realtime")}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    viewMode === "realtime"
                      ? isOnline
                        ? "bg-[#252238] text-[#a78bfa] shadow-sm"
                        : "bg-red-500/20 text-red-400 shadow-sm"
                      : "bg-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {isOnline ? t.realtime : t.offline}
                </button>
                <button
                  onClick={() => setViewMode("history")}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    viewMode === "history"
                      ? "bg-[#252238] text-[#a78bfa] shadow-sm"
                      : "bg-transparent text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {t.history}
                </button>
              </div>
            </div>

            {viewMode === "history" && (
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-1.5 bg-[#09090e] border border-[#2D2A4A] rounded-md text-xs text-gray-300 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#a78bfa] transition-colors cursor-pointer"
              >
                <option value="1m">{t.last1m}</option>
                <option value="5m">{t.last5m}</option>
                <option value="15m">{t.last15m}</option>
                <option value="1h">{t.last1h}</option>
                <option value="3h">{t.last3h}</option>
                <option value="6h">{t.last6h}</option>
                <option value="12h">{t.last12h}</option>
                <option value="24h">{t.last24h}</option>
              </select>
            )}
          </div>

          <div className="h-[350px] w-full mt-4">
            <SensorChart data={displayData} t={t} />
          </div>
        </div>
      </div>
    </main>
  );
}
