"use client";

import type { DashboardData } from "@/lib/dashboard";
import { EyeIcon, InfoIcon } from "./icons";

function toneFor(km: number) {
  if (km >= 20) return { stroke: "#2DD4BF", text: "text-teal-200", chip: "border-teal-300/30 bg-teal-400/10 text-teal-100" };
  if (km >= 10) return { stroke: "#FBBF24", text: "text-amber-200", chip: "border-amber-300/30 bg-amber-400/10 text-amber-100" };
  return { stroke: "#FB7185", text: "text-rose-200", chip: "border-rose-300/30 bg-rose-400/10 text-rose-100" };
}

export default function VisibilityCard({ data }: { data: DashboardData }) {
  const { averageKm, readings, observedAt, best } = data.visibility;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0.02, Math.min(1, averageKm / 30));
  const tone = toneFor(averageKm);

  return (
    <section id="visibility" className="scroll-mt-24" aria-labelledby="visibility-title">
      <div className="glass h-full rounded-[26px] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-teal-300/20 bg-teal-400/10 text-teal-300">
              <EyeIcon size={16} />
            </span>
            <div>
              <h2 id="visibility-title" className="text-[14px] font-semibold text-white">
                維港能見度
              </h2>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Harbour Visibility</p>
            </div>
          </div>
          <span className={`rounded-full border px-2.5 py-1 text-[10.5px] ${tone.chip}`}>
            {averageKm >= 20 ? "清晰" : averageKm >= 10 ? "普通" : "較低"}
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
                stroke={tone.stroke}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${circumference * pct} ${circumference}`}
                style={{ filter: `drop-shadow(0 0 6px ${tone.stroke}66)`, transition: "stroke-dasharray 600ms ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`num text-[30px] font-semibold leading-none ${tone.text}`}>
                {averageKm.toFixed(1)}
              </div>
              <div className="mt-1 text-[10px] text-slate-400">公里 · 平均</div>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            {readings.map((reading) => {
              const width = Math.max(4, Math.min(100, (reading.km / 30) * 100));
              return (
                <div key={reading.station}>
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="truncate text-slate-300">{reading.station}</span>
                    <span className="num shrink-0 font-medium text-slate-100">{reading.km.toFixed(0)} km</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${width}%`,
                        background: reading.km >= 20 ? "linear-gradient(90deg,#0EA5A5,#2DD4BF)" : reading.km >= 10 ? "linear-gradient(90deg,#B45309,#FBBF24)" : "linear-gradient(90deg,#9F1239,#FB7185)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <InfoIcon size={11} /> 最高 {best ? `${best.station} ${best.km.toFixed(0)} km` : "—"} · HKO LTMV 10 分鐘平均
          </span>
          <span className="num shrink-0">{observedAt ?? "—"} HKT</span>
        </div>
      </div>
    </section>
  );
}
