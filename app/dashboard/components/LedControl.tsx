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
  const [loadingBeep, setLoadingBeep] = useState(false);

  // 直接使用设备真实反馈的最新状态
  const isLedOn = !!latestData?.led;
  const isBeepOn = !!latestData?.beep;

  const [strInput, setStrInput] = useState("");
  const [loadingStr, setLoadingStr] = useState(false);
  const [strResult, setStrResult] = useState<string | null>(null);

  const handleStrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // 只允许小写字母和数字，最大长度10
    if (/^[a-z0-9]*$/.test(val) && val.length <= 10) {
      setStrInput(val);
    }
  };

  const sendStringCommand = async () => {
    if (!isOnline || !strInput) return;

    setLoadingStr(true);
    setStrResult(null);

    try {
      const response = await fetch("/api/control", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ str: strInput }),
      });

      if (response.ok) {
        setTimeout(() => {
          setStrResult("设备成功接收显示");
          setStrInput("");
          setLoadingStr(false);
          setTimeout(() => setStrResult(null), 3000);
        }, 1000);
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`发送失败: ${errorData.error || "未知原因"}`);
        setLoadingStr(false);
      }
    } catch (error) {
      console.error("Error sending string:", error);
      alert("网络请求出错");
      setLoadingStr(false);
    }
  };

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

  const toggleBeep = async () => {
    if (!isOnline) return;

    const newState = !isBeepOn;
    setLoadingBeep(true);

    try {
      const response = await fetch("/api/control", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ beep: newState }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(
          "Failed to toggle Beep, server response:",
          response.status,
          errorData,
        );
        alert(`操控蜂鸣器失败: ${errorData.error || "未知原因"}`);
      }
    } catch (error) {
      console.error("Error toggling Beep:", error);
      alert("网络请求出错");
    } finally {
      setLoadingBeep(false);
    }
  };

  const isLedDisabled = loadingLed || !isOnline;
  const isBeepDisabled = loadingBeep || !isOnline;
  const isStrDisabled = loadingStr || !isOnline || strInput.length === 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* 左侧：LED 控件卡片 */}
      <div className="bg-[#14141f] p-6 rounded-xl shadow-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between transition-colors hover:bg-white/[0.02]">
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

      {/* 右侧：蜂鸣器控件卡片 */}
      <div className="bg-[#14141f] p-6 rounded-xl shadow-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between transition-colors hover:bg-white/[0.02]">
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
                className={`h-2 w-2 rounded-full ${isBeepOn ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-gray-600"}`}
              ></div>
              <h2 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                {t.beepCtrl}
              </h2>
            </div>
            <span className="text-[10px] font-mono text-gray-600">CMD_02</span>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="text-sm font-medium font-sans text-gray-400 tracking-tight">
                {t.statusPrefix}
                <span
                  className={
                    isBeepOn ? "text-red-500 font-bold" : "text-gray-500"
                  }
                >
                  {isBeepOn ? t.active : t.standby}
                </span>
              </p>
            </div>
            <button
              onClick={toggleBeep}
              disabled={isBeepDisabled}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[#14141f] flex-shrink-0 border border-white/10 ${
                isBeepOn ? "bg-red-600" : "bg-[#09090e]"
              } ${isBeepDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isBeepOn ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 右侧：字符发送控件卡片 */}
      <div className="bg-[#14141f] p-6 rounded-xl shadow-2xl border border-white/5 relative overflow-hidden flex flex-col justify-center transition-colors hover:bg-white/[0.02]">
        {!isOnline && (
          <div className="absolute inset-0 bg-[#0d0d14]/80 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <span className="text-red-500 font-mono tracking-widest px-3 py-1 bg-black/40 rounded border border-red-500/20 text-xs">
              OFFLINE
            </span>
          </div>
        )}
        <div
          className={`flex flex-col w-full gap-3 transition-opacity ${!isOnline ? "opacity-30" : ""}`}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-blue-500"></div>
              <h2 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                {t.strPayload}
              </h2>
            </div>
            {strResult && (
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded">
                {t.success}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={strInput}
              onChange={handleStrChange}
              placeholder={t.strPlaceholder}
              disabled={loadingStr || !isOnline}
              className="flex-1 min-w-0 rounded bg-[#09090e] border border-white/10 px-3 py-1.5 text-sm font-mono text-gray-200 outline-none focus:border-[#a78bfa] focus:ring-1 focus:ring-[#a78bfa] disabled:opacity-50 placeholder:text-gray-600"
            />
            <button
              onClick={sendStringCommand}
              disabled={isStrDisabled}
              className={`px-4 py-1.5 rounded text-xs font-bold font-mono tracking-wider transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#a78bfa] focus:ring-offset-2 focus:ring-offset-[#14141f] border border-white/5 ${
                isStrDisabled
                  ? "bg-[#252238] text-gray-500 cursor-not-allowed border-transparent"
                  : "bg-gradient-to-r from-[#6d28d9] to-[#a78bfa] text-white hover:opacity-90"
              }`}
            >
              {loadingStr ? t.sending : t.send}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
