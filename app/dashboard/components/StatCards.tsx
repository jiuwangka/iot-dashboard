import { SensorData } from "./Dashboard";

interface StatCardsProps {
  isOnline: boolean;
  latestData: SensorData | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any;
}

export default function StatCards({ isOnline, latestData, t }: StatCardsProps) {
  if (!isOnline || !latestData) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl bg-[#14141f] p-6 shadow-2xl border border-white/5 flex items-center justify-center h-32 md:col-span-3">
          <p className="text-gray-500 font-mono tracking-widest text-sm">
            {t.awaiting}
          </p>
        </div>
      </div>
    );
  }

  const getDisplayValue = (val: string | number | null | undefined) => {
    if (val == null) return "--";
    const num = Number(val);
    if (Number.isNaN(num)) return "--";
    return num.toString();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Module 1: Temperature */}
      <div className="p-6 rounded-xl bg-[#14141f] shadow-2xl border border-white/5 bg-gradient-to-br from-transparent to-red-900/5 hover:bg-white/[0.02] transition-all hover:scale-[1.01]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-400"></div>
            <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              {t.roomTemp}
            </p>
          </div>
          <span className="text-[10px] font-mono text-gray-600">SENSOR_01</span>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-light font-mono text-gray-100 tracking-tight">
            {getDisplayValue(latestData.temperature)}
          </span>
          <span className="text-sm font-mono text-gray-500 mb-1">°C</span>
        </div>
        <div className="mt-4 h-1 w-full bg-black/40 rounded-full overflow-hidden">
          <div
            className="h-full bg-red-500 rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, (Number(latestData.temperature) / 50) * 100))}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Module 2: CPU Temp */}
      <div className="p-6 rounded-xl bg-[#14141f] shadow-2xl border border-white/5 bg-gradient-to-br from-transparent to-orange-900/5 hover:bg-white/[0.02] transition-all hover:scale-[1.01]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-orange-400"></div>
            <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              {t.cpuTemp}
            </p>
          </div>
          <span className="text-[10px] font-mono text-gray-600">CORE_00</span>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-light font-mono text-gray-100 tracking-tight">
            {getDisplayValue(latestData.cputemp)}
          </span>
          <span className="text-sm font-mono text-gray-500 mb-1">°C</span>
        </div>
        <div className="mt-4 h-1 w-full bg-black/40 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, (Number(latestData.cputemp) / 100) * 100))}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Module 3: Illuminance */}
      <div className="p-6 rounded-xl bg-[#14141f] shadow-2xl border border-white/5 bg-gradient-to-br from-transparent to-yellow-900/5 hover:bg-white/[0.02] transition-all hover:scale-[1.01]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]"></div>
            <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              {t.lux}
            </p>
          </div>
          <span className="text-[10px] font-mono text-gray-600">LUX_METER</span>
        </div>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-light font-mono text-gray-100 tracking-tight">
            {getDisplayValue(latestData.lux)}
          </span>
          <span className="text-sm font-mono text-gray-500 mb-1">Lux</span>
        </div>
        <div className="mt-4 h-1 w-full bg-black/40 rounded-full overflow-hidden">
          <div
            className="h-full bg-yellow-400 rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, (Number(latestData.lux) / 1000) * 100))}%`,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
