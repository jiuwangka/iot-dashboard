import { Lang } from "../locales";
import { SensorData } from "./Dashboard";

interface HeaderProps {
  isOnline: boolean;
  latestData: SensorData | null;
  lang: Lang;
  setLang: (lang: Lang) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}

export default function Header({
  isOnline,
  latestData,
  lang,
  setLang,
  t,
}: HeaderProps) {
  return (
    <header className="flex flex-col gap-6">
      {/* Top Navigation Bar style */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b mx-[-16px] md:mx-0 px-4 md:px-0 border-white/10 pb-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              {t.title}
            </h1>
          </div>
          <p className="text-sm text-gray-400 mt-2 font-medium tracking-wide">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 mt-4 md:mt-0">
          {/* Connection Status */}
          <div className="flex items-center gap-2 bg-[#1a1a24] border border-white/5 px-3 py-1.5 rounded-full">
            <span
              className={`relative flex h-2 w-2 ${isOnline ? "animate-pulse" : ""}`}
            >
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isOnline ? "bg-emerald-400 animate-ping" : "bg-red-400"
                }`}
              ></span>
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-red-500"
                }`}
              ></span>
            </span>
            <span
              className={`text-xs font-semibold ${isOnline ? "text-emerald-400" : "text-red-400"}`}
            >
              {isOnline ? t.online : t.offline}
            </span>
          </div>

          {/* LED Status */}
          <div className="flex items-center gap-2 bg-[#1a1a24] border border-white/5 px-3 py-1.5 rounded-full shadow-inner">
            <span className="text-[11px] text-gray-500 uppercase font-mono">
              {t.ledStatus}
            </span>
            <div className="flex items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full ${latestData?.led ? "bg-[#a78bfa] shadow-[0_0_8px_rgba(167,139,250,0.8)]" : "bg-gray-700"}`}
              ></div>
              <span className="text-xs font-semibold text-gray-300">
                {latestData?.led ? t.active : t.standby}
              </span>
            </div>
          </div>

          {/* BEEP Status */}
          <div className="flex items-center gap-2 bg-[#1a1a24] border border-white/5 px-3 py-1.5 rounded-full shadow-inner">
            <span className="text-[11px] text-gray-500 uppercase font-mono">
              {t.beepStatus}
            </span>
            <div className="flex items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full ${latestData?.beep ? "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)]" : "bg-gray-700"}`}
              ></div>
              <span className="text-xs font-semibold text-gray-300">
                {latestData?.beep ? t.active : t.standby}
              </span>
            </div>
          </div>

          {/* Language Toggle */}
          <div className="relative group ml-2">
            <button className="flex items-center justify-center p-2 rounded-full bg-[#1a1a24] border border-white/5 hover:border-[#a78bfa] hover:text-[#a78bfa] transition-all">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802"
                />
              </svg>
            </button>
            <div className="absolute right-0 top-full mt-2 w-32 rounded-lg bg-[#1a1a24] border border-white/10 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              <button
                onClick={() => setLang("zh")}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-white/5 transition-colors ${lang === "zh" ? "text-[#a78bfa]" : "text-gray-300"}`}
              >
                简体中文
              </button>
              <button
                onClick={() => setLang("en")}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-white/5 transition-colors ${lang === "en" ? "text-[#a78bfa]" : "text-gray-300"}`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
