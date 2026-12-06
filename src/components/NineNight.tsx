"use client";

import type { DashboardData } from "@/lib/dashboard";
import { MoonIcon, SparklesIcon, StarIcon } from "./icons";

function scoreTone(score: number) {
  if (score >= 80) return "text-emerald-300";
  if (score >= 65) return "text-amber-300";
  if (score >= 45) return "text-sky-300";
  return "text-rose-300";
}

export default function NineNight({ data }: { data: DashboardData }) {
  const nights = data.nights;
  const bestScore = Math.max(0, ...nights.map((night) => night.score));

  return (
    <section id="outlook" className="scroll-mt-24" aria-labelledby="outlook-title">
      <div className="glass rounded-[26px] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-indigo-300/25 bg-indigo-400/10 text-indigo-200">
              <SparklesIcon size={20} />
            </span>
            <div>
              <h2 id="outlook-title" className="text-[15px] font-semibold text-white">
                未來九晚觀星展望
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">
                以天文台九天預報（fnd）天氣字眼、最高濕度及當晚月相推算 ·{" "}
                {nights.length > 0 ? `最佳 ${nights.reduce((a, b) => (a.score >= b.score ? a : b)).date.slice(5).replace("-", "/")}` : "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" /> 極佳
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400/80" /> 良好
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400/80" /> 較差
            </span>
          </div>
        </div>

        <div className="no-scrollbar mt-4 flex snap-x gap-2 overflow-x-auto pb-1">
          {nights.map((night) => {
            const isBest = night.score === bestScore && nights.length > 1;
            return (
              <div
                key={night.date}
                className={`w-[104px] shrink-0 snap-start rounded-2xl border px-2.5 py-2.5 text-center ${
                  isBest
                    ? "border-amber-300/40 bg-amber-400/[0.08] shadow-[0_0_30px_-12px_rgba(251,191,36,0.5)]"
                    : "border-white/[0.07] bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between text-[9.5px] text-slate-500">
                  <span className="num">{night.date.slice(5).replace("-", "/")}</span>
                  {isBest && <span className="rounded bg-amber-400/20 px-1 text-[8px] text-amber-200">最佳</span>}
                </div>
                <div className="mt-1 text-[11px] text-slate-300">{night.week}</div>
                <div className="mt-1 text-[20px] leading-none" aria-hidden="true">
                  {night.moon.emoji}
                </div>
                <div className={`num mt-1.5 text-[19px] font-semibold leading-none ${scoreTone(night.score)}`}>
                  {night.score}
                </div>
                <div className="mt-1 flex items-center justify-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <StarIcon
                      key={index}
                      size={8}
                      className={index < night.stars ? "text-amber-300" : "text-slate-700"}
                      fill={index < night.stars ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <div className="mt-1.5 line-clamp-2 h-[24px] text-[9px] leading-tight text-slate-500">{night.text}</div>
                <div className="num mt-1 text-[9.5px] text-slate-400">
                  {night.minTemp != null && night.maxTemp != null ? `${night.minTemp}–${night.maxTemp}°C` : "—"}
                </div>
              </div>
            );
          })}
          {nights.length === 0 && (
            <div className="flex items-center gap-2 text-[11.5px] text-slate-400">
              <MoonIcon size={14} /> 暫時未能取得九天預報。
            </div>
          )}
        </div>

        {data.forecast?.generalSituation && (
          <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[10.5px] leading-relaxed text-slate-500">
            <span className="mr-1 text-slate-400">
              天氣概況（{data.forecast.updateTime ? data.forecast.updateTime.slice(11, 16) : "--:--"} HKT 更新）：
            </span>
            {data.forecast.generalSituation}
          </p>
        )}
      </div>
    </section>
  );
}
