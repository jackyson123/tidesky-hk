"use client";

import type { DashboardData } from "@/lib/dashboard";
import { formatMinutes } from "@/lib/time";
import { CodeIcon, ExternalLinkIcon, InfoIcon, WavesIcon } from "./icons";

export default function SiteFooter({ data }: { data: DashboardData }) {
  const updated = data.forecast?.updateTime ? data.forecast.updateTime.slice(11, 16) : null;

  return (
    <footer className="mt-1 border-t border-white/[0.07] pb-8 pt-5">
      <div className="flex flex-col gap-3 text-[10.5px] text-slate-500 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-[640px] space-y-1.5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <WavesIcon size={13} className="text-teal-300/80" />
            TideSky HK · 香港天象・潮汐實況通
          </div>
          <p className="flex items-start gap-1.5 leading-relaxed">
            <InfoIcon size={12} className="mt-0.5 shrink-0" />
            本工具為非官方項目，數據來自香港天文台開放數據（SRS、MRS、HHOT、HLT、LTMV、rhrread、fnd），以 HKT
            顯示。天文、黃金時段及觀星指數為本項目計算，僅供參考，不宜作航海、安全或官方用途。
            {updated && <span className="num whitespace-nowrap"> 預報更新 {updated} HKT.</span>}
          </p>
          <p className="num text-slate-600">
            頁面產生 {formatMinutes(data.nowMinutes)} HKT · 潮汐站 {data.station.code} · 日出日落{" "}
            {data.sun.source === "hko" ? "天文台 SRS" : "天文計算"}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <a
              href="https://data.weather.gov.hk/weatherAPI/doc/HKO_Open_Data_API_Documentation.pdf"
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-slate-300 transition hover:border-teal-300/40 hover:text-teal-200"
            >
              香港天文台開放數據 <ExternalLinkIcon size={11} />
            </a>
            <a
              href="https://github.com/jackyson123/tidesky-hk"
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-slate-300 transition hover:border-amber-300/40 hover:text-amber-200"
            >
              <CodeIcon size={12} /> GitHub
            </a>
          </div>
          <p className="text-slate-600">MIT License · Built for Hong Kong</p>
        </div>
      </div>
    </footer>
  );
}
