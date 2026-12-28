// 農曆節日倒數卡 — server component，日期以 Asia/Hong_Kong 計。
// 邏輯與資料喺 src/lib/festival-countdown.mjs（香港天文台對照表核實）。
// 拜神清單 app 未整，連結先預留指向主頁並講明；上架後改 BAISAN_LIST_URL 同 BAISAN_LIST_READY。
import {
  BAISAN_LIST_READY,
  BAISAN_LIST_URL,
  countdownLabel,
  hongKongToday,
  nextFestival,
} from "@/lib/festival-countdown.mjs";
import { CalendarIcon } from "./icons";

export default function FestivalCountdownCard() {
  const result = nextFestival(hongKongToday());

  return (
    <section id="festivals" className="scroll-mt-24" aria-labelledby="festivals-title">
      <div className="glass rounded-[26px] p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-300/25 bg-amber-400/10 text-amber-300">
            <CalendarIcon size={20} />
          </span>
          <div>
            <h2
              id="festivals-title"
              className="flex flex-wrap items-baseline gap-2 text-[15px] font-semibold text-white"
            >
              農曆節日倒數
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-amber-300/80">
                Lunar Festivals
              </span>
            </h2>
            <p className="mt-1 text-[11.5px] text-slate-400">
              送神、除夕、農曆新年、元宵、清明、端午、盂蘭、中秋、重陽、冬至
            </p>
          </div>
        </div>

        {result ? (
          <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="text-[26px] font-semibold leading-none text-white">
              {result.name}
              <span className="ml-2 text-[14px] font-normal text-slate-400">{result.lunar}</span>
            </p>
            <p className="num text-[13px] text-slate-300">
              {result.date} · <span className="font-medium text-amber-200">{countdownLabel(result)}</span>
            </p>
          </div>
        ) : (
          <p className="mt-4 text-[12px] text-slate-400">
            節日資料待更新，請按香港天文台對照表補上新一年日期。
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={BAISAN_LIST_URL}
            className="focus-ring inline-block rounded-full bg-amber-400/90 px-4 py-2 text-[13px] font-medium text-slate-900 transition hover:bg-amber-300"
          >
            {BAISAN_LIST_READY ? "睇拜神清單" : "拜神清單準備中，先去主頁"}
          </a>
          <p className="text-[10.5px] text-slate-500">
            日期來源：香港天文台《公曆與農曆日期對照表》，2026-12-28 核實，覆蓋至 2029-02-27。
          </p>
        </div>
      </div>
    </section>
  );
}
