"use client";

import type { DashboardData } from "@/lib/dashboard";
import { formatMinutes } from "@/lib/time";
import { CloudMoonIcon, MoonIcon, SparklesIcon, StarIcon, ThermometerIcon } from "./icons";

const RATING_STYLE: Record<string, { chip: string; ring: string; text: string }> = {
  great: { chip: "border-emerald-300/30 bg-emerald-400/10 text-emerald-100", ring: "#34D399", text: "text-emerald-200" },
  good: { chip: "border-amber-300/30 bg-amber-400/10 text-amber-100", ring: "#FBBF24", text: "text-amber-200" },
  fair: { chip: "border-sky-300/30 bg-sky-400/10 text-sky-100", ring: "#38BDF8", text: "text-sky-200" },
  poor: { chip: "border-rose-300/30 bg-rose-400/10 text-rose-100", ring: "#FB7185", text: "text-rose-200" },
};

const FACTORS = [
  { key: "sky", label: "天氣・雲量", en: "Sky clarity", Icon: CloudMoonIcon },
  { key: "visibility", label: "大氣透明度", en: "Transparency", Icon: SparklesIcon },
  { key: "humidity", label: "濕度", en: "Humidity", Icon: ThermometerIcon },
  { key: "moon", label: "月光影響", en: "Moonlight", Icon: MoonIcon },
] as const;

export default function StargazingCard({ data }: { data: DashboardData }) {
  const { score, rating, factors, bestWindow } = data.stargazing;
  const style = RATING_STYLE[rating.tone];
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0.02, Math.min(1, score / 100));

  return (
    <section id="stargazing" className="scroll-mt-24" aria-labelledby="stargazing-title">
      <div className="glass h-full rounded-[26px] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-400/10 text-amber-300">
              <StarIcon size={16} />
            </span>
            <div>
              <h2 id="stargazing-title" className="text-[14px] font-semibold text-white">
                觀星指數
              </h2>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Stargazing Score</p>
            </div>
          </div>
          <span className={`rounded-full border px-2.5 py-1 text-[10.5px] ${style.chip}`}>
            {rating.tc} · {rating.en}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-[132px] w-[132px] shrink-0">
            <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
              <circle cx="66" cy="66" r={radius} fill="none" stroke="rgba(148,178,224,0.12)" strokeWidth="9" />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={style.ring}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${circumference * pct} ${circumference}`}
                style={{ filter: `drop-shadow(0 0 8px ${style.ring}55)`, transition: "stroke-dasharray 600ms ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`num text-[34px] font-semibold leading-none ${style.text}`}>{score}</div>
              <div className="mt-1 text-[10px] text-slate-400">/ 100</div>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            {FACTORS.map(({ key, label, Icon }) => {
              const value = factors[key];
              return (
                <div key={key}>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <Icon size={12} className="text-slate-500" /> {label}
                    </span>
                    <span className="num text-slate-200">{value}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(3, value)}%`,
                        background:
                          value >= 70
                            ? "linear-gradient(90deg,#0F766E,#2DD4BF)"
                            : value >= 45
                              ? "linear-gradient(90deg,#B45309,#FBBF24)"
                              : "linear-gradient(90deg,#9F1239,#FB7185)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[10.5px]">
          <span className="flex items-center gap-1.5 text-slate-400">
            <MoonIcon size={12} className="text-amber-300/80" />
            {bestWindow ? (
              <>
                建議時段 <span className="num text-slate-100">{formatMinutes(bestWindow.start)}–{formatMinutes(bestWindow.end)}</span>
                <span className="text-slate-500">（{bestWindow.note}）</span>
              </>
            ) : (
              <span>今晚無明顯無月時段，月光較強</span>
            )}
          </span>
          <span className="text-slate-500">HKO fnd · rhrread · LTMV</span>
        </div>
      </div>
    </section>
  );
}
