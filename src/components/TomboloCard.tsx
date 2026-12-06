"use client";

import type { DashboardData } from "@/lib/dashboard";
import { TOMBOLO_THRESHOLDS, type TomboloClass } from "@/lib/tide";
import { formatMinutes } from "@/lib/time";
import { AlertIcon, FootprintsIcon, InfoIcon } from "./icons";

const TONE: Record<TomboloClass, { dot: string; bar: string; chip: string; label: string }> = {
  walkable: {
    dot: "bg-emerald-400",
    bar: "bg-emerald-400/75",
    chip: "border-emerald-300/30 bg-emerald-400/10 text-emerald-100",
    label: "可通行",
  },
  shallow: {
    dot: "bg-amber-400",
    bar: "bg-amber-400/75",
    chip: "border-amber-300/30 bg-amber-400/10 text-amber-100",
    label: "注意・淺水",
  },
  submerged: {
    dot: "bg-rose-400",
    bar: "bg-rose-500/[0.55]",
    chip: "border-rose-300/30 bg-rose-400/10 text-rose-100",
    label: "勿行・已被淹沒",
  },
};

export default function TomboloCard({ data }: { data: DashboardData }) {
  const { available, station, windows, daylight, status, nextOpen, referencePoint } = data.tombolo;
  const tone = TONE[status.kind];
  const usable = daylight.filter((window) => window.kind !== "submerged");

  return (
    <section id="tombolo" className="scroll-mt-24" aria-labelledby="tombolo-title">
      <div className="glass rounded-[26px] p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-300/25 bg-emerald-400/10 text-emerald-300">
              <FootprintsIcon size={20} />
            </span>
            <div>
              <h2 id="tombolo-title" className="flex flex-wrap items-baseline gap-2 text-[15px] font-semibold text-white">
                連島沙洲安全參考
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">Sharp Island Tombolo</span>
              </h2>
              <p className="mt-1 text-[11.5px] text-slate-400">
                橋咀洲 · 參考 {station.nameTc}（{station.nameEn}）潮汐 · 非官方安全指引
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${tone.dot} shadow-[0_0_12px_currentColor]`} />
            <div className="leading-tight">
              <div className="text-[10px] text-slate-400">{data.isToday ? "現在狀態" : `${formatMinutes(referencePoint)} 狀態`}</div>
              <div className="text-[13px] font-semibold text-white">{available ? tone.label : "暫無數據"}</div>
            </div>
            <div className="border-l border-white/10 pl-3 text-right leading-tight">
              <div className="text-[10px] text-slate-400">潮高</div>
              <div className="num text-[13px] font-medium text-slate-100">
                {status.height != null ? `${status.height.toFixed(2)} m` : "—"}
              </div>
            </div>
          </div>
        </div>

        {available ? (
          <>
            <div className="mt-5">
              <div className="relative flex h-9 w-full overflow-hidden rounded-full border border-white/[0.08] bg-white/[0.03]">
                {windows.map((window, index) => {
                  const width = ((window.end - window.start) / 1440) * 100;
                  return (
                    <div
                      key={`${window.start}-${index}`}
                      title={`${formatMinutes(window.start)}–${formatMinutes(window.end)} ${TONE[window.kind].label}`}
                      className={TONE[window.kind].bar}
                      style={{ width: `${width}%` }}
                    />
                  );
                })}
                {data.isToday && (
                  <div
                    className="absolute top-0 h-full w-[2px] bg-white/80"
                    style={{ left: `${(data.nowMinutes / 1440) * 100}%` }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="num mt-1 flex justify-between text-[9.5px] text-slate-500">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                <div className="eyebrow text-[9.5px]">下次可通行（日光時段）</div>
                <div className="mt-1 text-[13.5px] font-medium text-slate-100">
                  {nextOpen ? (
                    <>
                      <span className="num">{formatMinutes(nextOpen.start)}–{formatMinutes(nextOpen.end)}</span>
                      <span className="ml-2 text-[11px] text-emerald-300/90">{TONE[nextOpen.kind].label}</span>
                    </>
                  ) : usable.length > 0 ? (
                    <>
                      <span className="num text-slate-300">
                        {formatMinutes(usable[usable.length - 1].start)}–{formatMinutes(usable[usable.length - 1].end)}
                      </span>
                      <span className="ml-2 text-[11px] text-slate-500">今日已過去</span>
                    </>
                  ) : (
                    <span className="text-slate-400">今日日光時段內沒有低於 1.4 m 的窗口</span>
                  )}
                </div>
                <div className="mt-1 text-[10.5px] text-slate-500">
                  日出 {formatMinutes(data.sun.sunrise)} – 日落 {formatMinutes(data.sun.sunset)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                <div className="eyebrow text-[9.5px]">日光時段內窗口</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {usable.length > 0 ? (
                    usable.map((window, index) => (
                      <span
                        key={`${window.start}-chip-${index}`}
                        className={`num rounded-lg border px-2 py-1 text-[10.5px] ${TONE[window.kind].chip}`}
                      >
                        {formatMinutes(window.start)}–{formatMinutes(window.end)}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400">整個日光時段沙洲都被淹沒</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-1.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-1.5">
                <InfoIcon size={12} className="shrink-0 text-slate-500" />
                參考門檻：&lt; {TOMBOLO_THRESHOLDS.walkable.toFixed(1)} m 可通行 ·{" "}
                {TOMBOLO_THRESHOLDS.walkable.toFixed(1)}–{TOMBOLO_THRESHOLDS.shallow.toFixed(1)} m 淺水注意 · ≥{" "}
                {TOMBOLO_THRESHOLDS.shallow.toFixed(1)} m 勿行
              </span>
              <span className="flex items-center gap-1 text-amber-300/80">
                <AlertIcon size={12} /> 實際情況受風浪影響，出發前請以現場及天文台預報為準
              </span>
            </div>
          </>
        ) : (
          <p className="mt-4 text-[12px] text-slate-400">
            未能取得大廟灣（TMW）潮汐數據，沙洲參考暫停顯示。其他潮汐站資料仍可正常查看。
          </p>
        )}
      </div>
    </section>
  );
}
