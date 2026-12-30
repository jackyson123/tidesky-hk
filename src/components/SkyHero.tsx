"use client";

import { useEffect, useMemo, useState } from "react";
import type { DashboardData } from "@/lib/dashboard";
import { addDaysIso, formatMinutes, hktInstant, weekdayTc } from "@/lib/time";
import { CompassIcon, MoonGlyph, SunriseIcon, SunsetIcon } from "./icons";
import GoldenHourCalendarButton from "./GoldenHourCalendarButton";

const P0 = { x: 62, y: 252 };
const P1 = { x: 500, y: -46 };
const P2 = { x: 938, y: 252 };
const VIEW_W = 1000;
const VIEW_H = 290;

function arcPoint(t: number) {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

function arcPath(from: number, to: number) {
  const steps = 64;
  let path = "";
  for (let index = 0; index <= steps; index += 1) {
    const t = from + ((to - from) * index) / steps;
    const point = arcPoint(t);
    path += `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)} `;
  }
  return path.trim();
}

const baseArc = arcPath(0, 1);

function minutesFromTimestamp(ms: number): number {
  const shifted = new Date(ms + 8 * 3600 * 1000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes() + shifted.getUTCSeconds() / 60;
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const clock = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return days > 0 ? `${days}日 ${clock}` : clock;
}

interface HeroState {
  kicker: string;
  deadline: number | null;
  sub: string;
  staticValue?: string;
}

function heroState(data: DashboardData, nowMs: number): HeroState {
  const date = data.date;
  const morning = data.windows.morningGolden;
  const evening = data.windows.eveningGolden;

  if (!data.isToday) {
    const target = hktInstant(date, evening[0]).getTime();
    if (target > nowMs) {
      return { kicker: "距離所選日期黃金時段", deadline: target, sub: `${formatMinutes(evening[0])}–${formatMinutes(evening[1])} · 日落 ${formatMinutes(data.sun.sunset)}` };
    }
    return {
      kicker: "所選日期黃金時段",
      deadline: null,
      sub: `${formatMinutes(evening[0])}–${formatMinutes(evening[1])} · 日落 ${formatMinutes(data.sun.sunset)}`,
      staticValue: "已過去",
    };
  }

  const nowMin = minutesFromTimestamp(nowMs);
  const inMorning = nowMin >= morning[0] && nowMin < morning[1];
  const inEvening = nowMin >= evening[0] && nowMin <= evening[1];

  if (inEvening) {
    return {
      kicker: "GOLDEN HOUR · 黃昏黃金時段",
      deadline: hktInstant(date, evening[1]).getTime(),
      sub: `至日落 ${formatMinutes(data.sun.sunset)}`,
    };
  }
  if (inMorning) {
    return {
      kicker: "GOLDEN HOUR · 早上黃金時段",
      deadline: hktInstant(date, morning[1]).getTime(),
      sub: `至 ${formatMinutes(morning[1])}`,
    };
  }
  if (nowMin < morning[0]) {
    return {
      kicker: "距離日出黃金時段",
      deadline: hktInstant(date, morning[0]).getTime(),
      sub: `${formatMinutes(morning[0])}–${formatMinutes(morning[1])}`,
    };
  }
  if (nowMin < evening[0]) {
    return {
      kicker: "距離黃昏黃金時段",
      deadline: hktInstant(date, evening[0]).getTime(),
      sub: `${formatMinutes(evening[0])}–${formatMinutes(evening[1])} · 日落 ${formatMinutes(data.sun.sunset)}`,
    };
  }
  const tomorrow = addDaysIso(date, 1);
  return {
    kicker: "距離明日黃金時段",
    deadline: hktInstant(tomorrow, data.tomorrow.windows.morningGolden[0]).getTime(),
    sub: `明日 ${formatMinutes(data.tomorrow.windows.morningGolden[0])}–${formatMinutes(data.tomorrow.windows.morningGolden[1])}`,
  };
}

export default function SkyHero({ data }: { data: DashboardData }) {
  const [nowMs, setNowMs] = useState(() => new Date(data.generatedAt).getTime());

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const state = useMemo(() => heroState(data, nowMs), [data, nowMs]);
  const remaining = state.deadline ? state.deadline - nowMs : 0;

  const nowMin = data.isToday ? minutesFromTimestamp(nowMs) : (data.sun.sunrise + data.sun.sunset) / 2;
  const progress = Math.max(0, Math.min(1, (nowMin - data.sun.sunrise) / Math.max(1, data.sun.sunset - data.sun.sunrise)));
  const sunPoint = arcPoint(progress);
  const sunDown = nowMin < data.sun.sunrise || nowMin > data.sun.sunset;
  const goldenNow =
    data.isToday && nowMin >= data.windows.eveningGolden[0] && nowMin <= data.windows.eveningGolden[1];

  const { moon, sun } = data;

  return (
    <section id="overview" className="scroll-mt-24" aria-labelledby="hero-title">
      <div className="relative overflow-hidden rounded-[26px] border border-white/10 shadow-[0_40px_120px_-60px_rgba(0,0,0,1)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/harbour.jpg"
          alt="維多利亞港黃昏天際線"
          className="absolute inset-0 h-full w-full object-cover object-[50%_66%]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080d1c]/[0.92] via-[#0b132b]/[0.45] to-[#070b18]/[0.96]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_118%,rgba(245,158,11,0.22),transparent_62%)]" />

        <div className="relative z-10 flex flex-col gap-1 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-amber-200">
                  {data.isToday ? "LIVE · 今日" : "所選日期"}
                </span>
                <h2 id="hero-title" className="text-[13px] font-medium text-slate-200">
                  {data.date.replace(/-/g, " / ")} · {weekdayTc(data.date)}
                </h2>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {data.station.nameTc} {data.station.nameEn} · 天文台開放數據實時計算
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-2.5 py-1.5 backdrop-blur-md">
              <MoonGlyph illumination={moon.phase.illumination} waxing={moon.phase.waxing} size={30} />
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-slate-100">{moon.phase.nameTc}</div>
                <div className="num text-[9.5px] text-slate-400">{Math.round(moon.phase.illumination * 100)}% 被照亮</div>
              </div>
            </div>
          </div>

          <div className="relative mt-1 h-[170px] sm:h-[215px]">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="arcGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.55" />
                  <stop offset="55%" stopColor="#FBBF24" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <linearGradient id="arcRest" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.16" />
                </linearGradient>
              </defs>
              <path d={baseArc} fill="none" stroke="url(#arcRest)" strokeWidth="1.4" strokeDasharray="5 7" vectorEffect="non-scaling-stroke" />
              <path d={arcPath(0, Math.max(0.002, progress))} fill="none" stroke="url(#arcGold)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <circle cx={P0.x} cy={P0.y} r="4" fill="#FDE68A" opacity="0.85" />
              <circle cx={P2.x} cy={P2.y} r="4" fill="#FDE68A" opacity="0.85" />
            </svg>

            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700"
              style={{ left: `${(sunPoint.x / VIEW_W) * 100}%`, top: `${(sunPoint.y / VIEW_H) * 100}%` }}
            >
              <div className="relative">
                <div
                  className={`absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl ${
                    goldenNow ? "bg-amber-400/60" : "bg-amber-300/25"
                  }`}
                />
                <div
                  className={`relative h-3.5 w-3.5 rounded-full bg-amber-200 shadow-[0_0_18px_6px_rgba(251,191,36,0.55)] ${
                    sunDown ? "opacity-40" : "opacity-100"
                  }`}
                />
              </div>
            </div>

            <div className="absolute left-1/2 top-0 w-[min(100%,430px)] -translate-x-1/2 text-center">
              <p className="eyebrow text-amber-300/90">{state.kicker}</p>
              <div
                data-testid="hero-countdown"
                className="num mt-1 text-[40px] font-semibold leading-none text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] sm:text-[54px]"
              >
                {state.staticValue ?? formatCountdown(remaining)}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-300/[0.85]">{state.sub}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 items-end gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-400/10 text-amber-300">
                <SunriseIcon size={17} />
              </span>
              <div className="leading-tight">
                <div className="eyebrow text-[9.5px]">Sunrise</div>
                <div className="num text-[17px] font-semibold text-white sm:text-[20px]">{formatMinutes(sun.sunrise)}</div>
                <div className="flex items-center gap-1 text-[9.5px] text-slate-400">
                  <CompassIcon size={10} /> {Math.round(sun.sunriseAzimuth)}°
                </div>
              </div>
            </div>

            <div className="text-center leading-tight">
              <div className="eyebrow text-[9.5px]">Daylight</div>
              <div className="num text-[13px] font-medium text-slate-200">
                {Math.floor(sun.dayLength / 60)}h {String(Math.round(sun.dayLength % 60)).padStart(2, "0")}m
              </div>
              <div className="text-[10px] text-slate-400">
                黃金時段 {formatMinutes(data.windows.eveningGolden[0])}–{formatMinutes(data.windows.eveningGolden[1])}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 text-right sm:gap-2.5">
              <div className="leading-tight">
                <div className="eyebrow text-[9.5px]">Sunset</div>
                <div className="num text-[17px] font-semibold text-white sm:text-[20px]">{formatMinutes(sun.sunset)}</div>
                <div className="flex items-center justify-end gap-1 text-[9.5px] text-slate-400">
                  {Math.round(sun.sunsetAzimuth)}° <CompassIcon size={10} />
                </div>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-300/20 bg-orange-400/10 text-orange-300">
                <SunsetIcon size={17} />
              </span>
            </div>
          </div>

          <div className="mt-3 flex justify-center border-t border-white/5 pt-3 text-slate-200">
            <GoldenHourCalendarButton
              initialDate={data.date}
              getWindows={async (dateISO) => {
                const res = await fetch(`/api/dashboard?date=${dateISO}&station=${data.station.code}`);
                if (!res.ok) throw new Error("dashboard fetch failed");
                const d = await res.json();
                const win = (w: [number, number]) => ({
                  start: hktInstant(dateISO, w[0]).toISOString(),
                  end: hktInstant(dateISO, w[1]).toISOString(),
                });
                return { morning: win(d.windows.morningGolden), evening: win(d.windows.eveningGolden) };
              }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/5 pt-3 text-[10.5px] text-slate-300 sm:grid-cols-4">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5">
              <span className="text-slate-400">月出</span>
              <span className="num text-slate-100">{moon.rise != null ? formatMinutes(moon.rise) : "—"}</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5">
              <span className="text-slate-400">月落</span>
              <span className="num text-slate-100">{moon.set != null ? formatMinutes(moon.set) : "—"}</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5">
              <span className="text-slate-400">藍調時段</span>
              <span className="num text-slate-100">
                {formatMinutes(data.windows.eveningBlue[0])}–{formatMinutes(data.windows.eveningBlue[1])}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5">
              <span className="text-slate-400">天文暮光</span>
              <span className="num text-slate-100">{formatMinutes(data.windows.dusk)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
