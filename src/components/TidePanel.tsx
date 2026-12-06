"use client";

import { useMemo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardData } from "@/lib/dashboard";
import { STATION_REGIONS, TIDE_STATIONS } from "@/lib/stations";
import { heightAt } from "@/lib/tide";
import { formatMinutes, weekdayTc } from "@/lib/time";
import {
  CalendarIcon,
  ChevronDownIcon,
  MinusIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WavesIcon,
} from "./icons";

const X_TICKS = [0, 360, 720, 1080, 1440];

export default function TidePanel({
  data,
  date,
  stationCode,
  unit,
  loading,
  minDate,
  maxDate,
  onDateChange,
  onStationChange,
  onUnitChange,
}: {
  data: DashboardData;
  date: string;
  stationCode: string;
  unit: "m" | "ft";
  loading: boolean;
  minDate: string;
  maxDate: string;
  onDateChange: (date: string) => void;
  onStationChange: (code: string) => void;
  onUnitChange: (unit: "m" | "ft") => void;
}) {
  const factor = unit === "m" ? 1 : 3.280_84;

  const chartData = useMemo(
    () => data.tide.series.map((point) => ({ minute: point.minute, height: point.height * factor })),
    [data.tide.series, factor],
  );

  const extremes = useMemo(
    () =>
      data.tide.extremes.map((extreme) => ({
        ...extreme,
        display: extreme.height * factor,
      })),
    [data.tide.extremes, factor],
  );

  const { domain, ticks } = useMemo(() => {
    const values = chartData.map((point) => point.height);
    const low = Math.min(...values);
    const high = Math.max(...values);
    const pad = Math.max(0.12, (high - low) * 0.2);
    const step = unit === "m" ? 0.5 : 1;
    const start = Math.floor((low - pad) / step) * step;
    const end = Math.ceil((high + pad) / step) * step;
    const tickValues: number[] = [];
    for (let value = start; value <= end + 0.001; value += step) tickValues.push(Number(value.toFixed(2)));
    return { domain: [start, end] as [number, number], ticks: tickValues };
  }, [chartData, unit]);

  const stats = data.tide.stats;
  const currentValue = data.current
    ? data.current.height * factor
    : (heightAt(data.tide.series, 720) ?? 0) * factor;
  const trend = data.current?.trend;
  const TrendIcon = trend === "rising" ? TrendingUpIcon : trend === "falling" ? TrendingDownIcon : MinusIcon;
  const trendLabel = trend === "rising" ? "上升中" : trend === "falling" ? "下降中" : "平潮";

  const highs = extremes.filter((extreme) => extreme.kind === "high");
  const lows = extremes.filter((extreme) => extreme.kind === "low");

  return (
    <section id="tide" className="scroll-mt-24" aria-labelledby="tide-title">
      <div className="glass rounded-[26px] p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-teal-300/25 bg-teal-400/10 text-teal-300">
              <WavesIcon size={20} />
            </span>
            <div>
              <h2 id="tide-title" className="flex items-baseline gap-2 text-[15px] font-semibold tracking-wide text-white">
                潮汐實況
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-teal-300/80">Tide Live</span>
                {loading && <span className="text-[10px] font-normal text-slate-400">更新中…</span>}
              </h2>
              <p className="mt-1 text-[11.5px] text-slate-400">
                {data.station.nameTc} · {data.station.nameEn} · {data.date.replace(/-/g, " / ")}（{weekdayTc(date)}）
                {data.sun.source === "computed" && <span className="ml-1 text-amber-300/80">· 日出日落為天文計算值</span>}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="focus-ring flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 transition hover:border-teal-300/40">
              <CalendarIcon size={14} className="text-teal-300" />
              <input
                type="date"
                value={date}
                min={minDate}
                max={maxDate}
                onChange={(event) => onDateChange(event.target.value || date)}
                aria-label="選擇潮汐日期"
                className="num w-[116px] bg-transparent text-[12px] text-slate-100 outline-none"
              />
            </label>

            <div className="relative">
              <select
                value={stationCode}
                onChange={(event) => onStationChange(event.target.value)}
                aria-label="選擇潮汐站"
                className="focus-ring appearance-none rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-3 pr-8 text-[12px] text-slate-100 transition hover:border-teal-300/40"
              >
                {STATION_REGIONS.map((region) => (
                  <optgroup key={region} label={region}>
                    {TIDE_STATIONS.filter((station) => station.region === region).map((station) => (
                      <option key={station.code} value={station.code}>
                        {station.nameTc} {station.nameEn}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDownIcon
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-0.5" role="group" aria-label="潮高單位">
              {(["m", "ft"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={unit === value}
                  onClick={() => onUnitChange(value)}
                  className={`rounded-[9px] px-2.5 py-1.5 text-[11.5px] transition ${
                    unit === value ? "bg-teal-400/20 text-teal-100" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="eyebrow text-[9.5px]">{data.isToday ? "現在水位" : "今日中段"}</div>
            <div className="num mt-1 text-[20px] font-semibold text-white">
              {currentValue.toFixed(2)}
              <span className="ml-1 text-[11px] font-normal text-slate-400">{unit}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-teal-200/[0.85]">
              <TrendIcon size={12} /> {data.isToday ? trendLabel : "潮汐曲線"}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="eyebrow text-[9.5px]">今日潮差</div>
            <div className="num mt-1 text-[20px] font-semibold text-white">
              {(stats.range * factor).toFixed(2)}
              <span className="ml-1 text-[11px] font-normal text-slate-400">{unit}</span>
            </div>
            <div className="mt-0.5 text-[10px] text-slate-400">
              {Math.min(...chartData.map((p) => p.height)).toFixed(2)} – {Math.max(...chartData.map((p) => p.height)).toFixed(2)} {unit}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="eyebrow text-[9.5px]">高潮</div>
            <div className="num mt-1 text-[20px] font-semibold text-amber-200">
              {highs.length > 0 ? `${highs[0].display.toFixed(2)}` : "—"}
              <span className="ml-1 text-[11px] font-normal text-slate-400">{unit}</span>
            </div>
            <div className="num mt-0.5 text-[10px] text-slate-400">
              {highs.length > 0 ? highs.map((high) => formatMinutes(high.minutes)).join(" · ") : "無資料"}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
            <div className="eyebrow text-[9.5px]">低潮</div>
            <div className="num mt-1 text-[20px] font-semibold text-teal-200">
              {lows.length > 0 ? `${lows[0].display.toFixed(2)}` : "—"}
              <span className="ml-1 text-[11px] font-normal text-slate-400">{unit}</span>
            </div>
            <div className="num mt-0.5 text-[10px] text-slate-400">
              {lows.length > 0 ? lows.map((low) => formatMinutes(low.minutes)).join(" · ") : "無資料"}
            </div>
          </div>
        </div>

        <div className="mt-3 h-[280px] w-full sm:h-[340px]" role="img" aria-label="24 小時潮汐高度曲線圖">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 26, right: 14, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="tideFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2DD4BF" stopOpacity={0.42} />
                  <stop offset="55%" stopColor="#0EA5A5" stopOpacity={0.16} />
                  <stop offset="100%" stopColor="#0B132B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="tideStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="55%" stopColor="#2DD4BF" />
                  <stop offset="100%" stopColor="#14B8A6" />
                </linearGradient>
              </defs>

              <CartesianGrid horizontal vertical={false} stroke="rgba(148,178,224,0.1)" strokeDasharray="3 6" />
              <XAxis
                dataKey="minute"
                type="number"
                domain={[0, 1440]}
                ticks={X_TICKS}
                tickFormatter={(value: number) => formatMinutes(value)}
                tick={{ fill: "#7C8DB5", fontSize: 10.5 }}
                tickLine={false}
                axisLine={false}
                interval={0}
                height={26}
              />
              <YAxis
                domain={domain}
                ticks={ticks}
                tickFormatter={(value: number) => value.toFixed(1)}
                tick={{ fill: "#7C8DB5", fontSize: 10.5 }}
                tickLine={false}
                axisLine={false}
                width={38}
              />
              <Tooltip
                cursor={{ stroke: "rgba(45,212,191,0.4)", strokeWidth: 1, strokeDasharray: "4 4" }}
                contentStyle={{
                  background: "rgba(11,19,43,0.96)",
                  border: "1px solid rgba(148,178,224,0.22)",
                  borderRadius: 12,
                  padding: "8px 12px",
                  boxShadow: "0 24px 48px -24px rgba(0,0,0,0.9)",
                }}
                labelStyle={{ color: "#93A4C8", fontSize: 11 }}
                itemStyle={{ color: "#E8EEF9", fontSize: 12 }}
                labelFormatter={(value) => `${formatMinutes(Number(value))} HKT`}
                formatter={(value) => [`${Number(value).toFixed(2)} ${unit}`, "潮高"]}
              />

              {data.isToday && (
                <ReferenceLine
                  x={data.nowMinutes}
                  stroke="rgba(226,232,240,0.45)"
                  strokeWidth={1}
                  strokeDasharray="3 5"
                  label={{ value: "現在", position: "insideBottom", fill: "#CBD5E1", fontSize: 10 }}
                />
              )}
              <ReferenceLine x={data.sun.sunrise} stroke="rgba(251,191,36,0.22)" strokeDasharray="2 6" />
              <ReferenceLine x={data.sun.sunset} stroke="rgba(251,191,36,0.22)" strokeDasharray="2 6" />

              <Area
                type="monotone"
                dataKey="height"
                stroke="url(#tideStroke)"
                strokeWidth={2.4}
                fill="url(#tideFill)"
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 4, fill: "#5EEAD4", stroke: "#0B132B", strokeWidth: 2 }}
              />

              {extremes.map((extreme, index) => (
                <ReferenceDot
                  key={`${extreme.minutes}-${index}`}
                  x={extreme.minutes}
                  y={extreme.display}
                  r={3.6}
                  fill="#E8EEF9"
                  stroke="#0B132B"
                  strokeWidth={1.5}
                  label={{
                    value: `${extreme.display.toFixed(1)} ${unit}`,
                    position: extreme.kind === "high" ? "top" : "bottom",
                    fill: extreme.kind === "high" ? "#FDE68A" : "#99F6E4",
                    fontSize: 10.5,
                    fontWeight: 600,
                    offset: 9,
                  }}
                />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {extremes.map((extreme, index) => (
            <div
              key={`${extreme.minutes}-card-${index}`}
              className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                  extreme.kind === "high" ? "bg-amber-400/[0.12] text-amber-300" : "bg-teal-400/[0.12] text-teal-300"
                }`}
              >
                {extreme.kind === "high" ? <TrendingUpIcon size={14} /> : <TrendingDownIcon size={14} />}
              </span>
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400">{extreme.kind === "high" ? "高潮" : "低潮"}</div>
                <div className="num text-[12px] font-medium text-slate-100">
                  {formatMinutes(extreme.minutes)} · {extreme.display.toFixed(2)} {unit}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[10px] leading-relaxed text-slate-500">
          潮高為海圖基準面以上高度，時區 HKT（UTC+8）。資料來源：香港天文台開放數據 HHOT（每小時潮高）及 HLT（高低潮時間）。
          「現在」線只會於今日顯示。
        </p>
      </div>
    </section>
  );
}
