"use client";

import { useState } from "react";
import { SensorData } from "./Dashboard";
import { locales } from "../locales";

export default function LedControl({
  isOnline,
  latestData,
  lang,
}: {
  isOnline: boolean;
  latestData: SensorData | null;
  lang: "zh" | "en";
}) {
  const t = locales[lang];
  const [loadingLed, setLoadingLed] = useState(false);

  // 直接使用设备真实反馈的最新状态
  const isLedOn = !!latestData?.led;

  const toggleLed = async () => {
    if (!isOnline) return;

    const newState = !isLedOn;
    setLoadingLed(true);

    try {
      const response = await fetch("/api/control", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ led: newState }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(
          "Failed to toggle LED, server response:",
          response.status,
          errorData,
        );
        alert(`操控失败: ${errorData.error || "未知原因"}`);
      }
    } catch (error) {
      console.error("Error toggling LED:", error);
      alert("网络请求出错");
    } finally {
      setLoadingLed(false);
    }
  };

  const isLedDisabled = loadingLed || !isOnline;

  const getHumidityDisplay = () => {
    if (latestData?.humidity == null) return "--";
    const num = Number(latestData.humidity);
    if (Number.isNaN(num)) return "--";
    return num.toString();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 左侧：湿度显示卡片（原蜂鸣器位置并调整至最左） */}
      <div className="bg-[#14141f] p-6 rounded-xl shadow-2xl border border-white/5 bg-gradient-to-br from-transparent to-cyan-900/10 hover:bg-white/[0.02] transition-all hover:scale-[1.005] relative overflow-hidden flex flex-col justify-between">
        {!isOnline && (
          <div className="absolute inset-0 bg-[#0d0d14]/80 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <span className="text-red-500 font-mono tracking-widest px-3 py-1 bg-black/40 rounded border border-red-500/20 text-xs">
              OFFLINE
            </span>
          </div>
        )}
        <div
          className={`flex flex-col w-full h-full justify-between transition-opacity ${!isOnline ? "opacity-30" : ""}`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
              <h2 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                {t.humidity}
              </h2>
            </div>
            <span className="text-[10px] font-mono text-gray-600">SENSOR_02</span>
          </div>

          <div className="flex items-end gap-2">
            <span className="text-3xl font-light font-mono text-gray-100 tracking-tight">
              {getHumidityDisplay()}
            </span>
            <span className="text-sm font-mono text-cyan-400/80 mb-1 font-semibold">%RH</span>
          </div>

          <div className="mt-4 h-1 w-full bg-black/40 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, Number(latestData?.humidity || 0)))}%`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* 右侧：LED 控件卡片 */}
      <div className="bg-[#14141f] p-6 rounded-xl shadow-2xl border border-white/5 bg-gradient-to-br from-transparent to-purple-900/5 hover:bg-white/[0.02] transition-all hover:scale-[1.005] relative overflow-hidden flex flex-col justify-between">
        {!isOnline && (
          <div className="absolute inset-0 bg-[#0d0d14]/80 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <span className="text-red-500 font-mono tracking-widest px-3 py-1 bg-black/40 rounded border border-red-500/20 text-xs">
              OFFLINE
            </span>
          </div>
        )}
        <div
          className={`flex flex-col w-full h-full justify-between transition-opacity ${!isOnline ? "opacity-30" : ""}`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2">
              <div
                className={`h-2 w-2 rounded-full ${isLedOn ? "bg-[#a78bfa] shadow-[0_0_8px_rgba(167,139,250,0.8)]" : "bg-gray-600"}`}
              ></div>
              <h2 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                {t.ledCtrl}
              </h2>
            </div>
            <span className="text-[10px] font-mono text-gray-600">CMD_01</span>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="text-sm font-medium font-sans text-gray-400 tracking-tight">
                {t.statusPrefix}
                <span
                  className={
                    isLedOn ? "text-[#a78bfa] font-bold" : "text-gray-500"
                  }
                >
                  {isLedOn ? t.active : t.standby}
                </span>
              </p>
            </div>
            <button
              onClick={toggleLed}
              disabled={isLedDisabled}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#a78bfa] focus:ring-offset-2 focus:ring-offset-[#14141f] flex-shrink-0 border border-white/10 ${
                isLedOn ? "bg-[#6d28d9]" : "bg-[#09090e]"
              } ${isLedDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isLedOn ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
