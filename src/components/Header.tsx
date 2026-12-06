"use client";

import { useEffect, useState } from "react";
import type { DashboardData } from "@/lib/dashboard";
import { formatMinutes } from "@/lib/time";
import { CloudMoonIcon, DropletsIcon, RefreshIcon, SunIcon, AlertIcon, MapPinIcon, LogoMark } from "./icons";

function WeatherGlyph({ icon }: { icon: number | null }) {
  if (icon != null && icon >= 60 && icon <= 65) return <AlertIcon size={18} className="text-sky-300" />;
  if (icon != null && (icon >= 80 || (icon >= 60 && icon <= 64))) return <DropletsIcon size={18} className="text-sky-300" />;
  if (icon === 50 || icon === 51) return <SunIcon size={18} className="text-amber-300" />;
  return <CloudMoonIcon size={18} className="text-slate-300" />;
}

export default function Header({
  data,
  loading,
  onRefresh,
}: {
  data: DashboardData | null;
  loading: boolean;
  onRefresh: () => void;
}) {
  const [clock, setClock] = useState(() => (data ? formatMinutes(data.nowMinutes) : "--:--"));

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hkt = new Date(now.getTime() + 8 * 3600 * 1000);
      setClock(`${String(hkt.getUTCHours()).padStart(2, "0")}:${String(hkt.getUTCMinutes()).padStart(2, "0")}`);
    };
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="relative z-20 mx-auto w-full max-w-[1360px] px-4 pb-4 pt-5 sm:px-6 sm:pt-7">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <LogoMark size={40} />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h1 className="truncate text-[22px] font-semibold leading-none tracking-tight text-white sm:text-[26px]">
                TideSky <span className="text-amber-400">HK</span>
              </h1>
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] tracking-[0.16em] text-slate-300 sm:inline">
                HKO LIVE
              </span>
            </div>
            <p className="mt-1 truncate text-[11.5px] text-slate-400 sm:text-xs">
              香港天象・潮汐實況通
              <span className="hidden sm:inline"> · Astronomy, Golden Hour &amp; Tide Live</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 md:flex">
            <MapPinIcon size={16} className="text-teal-300" />
            <div className="leading-tight">
              <div className="text-[12px] font-medium text-slate-100">香港天文台</div>
              <div className="num text-[10px] text-slate-400">22.30°N · 114.17°E · {clock} HKT</div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <WeatherGlyph icon={data?.weather?.icon ?? null} />
            <div className="leading-tight">
              <div className="num text-[15px] font-semibold text-white">
                {data?.weather?.temperature != null ? `${Math.round(data.weather.temperature)}°C` : "--°C"}
              </div>
              <div className="text-[10px] text-slate-400">{data?.weather?.label.tc ?? "天氣"}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            aria-label="重新整理"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-teal-300/40 hover:text-teal-200"
          >
            <RefreshIcon size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
    </header>
  );
}
