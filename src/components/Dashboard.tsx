"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { DashboardData } from "@/lib/dashboard";
import { addDaysIso, todayIsoHkt } from "@/lib/time";
import Header from "./Header";
import NineNight from "./NineNight";
import Rail from "./Rail";
import SiteFooter from "./SiteFooter";
import SkyHero from "./SkyHero";
import StargazingCard from "./StargazingCard";
import TidePanel from "./TidePanel";
import TomboloCard from "./TomboloCard";
import VisibilityCard from "./VisibilityCard";
import { AlertIcon, RefreshIcon } from "./icons";

export default function Dashboard({
  initial,
  initialError,
  festivalCard,
}: {
  initial: DashboardData | null;
  initialError: string | null;
  /** Server-rendered lunar festival countdown card (Asia/Hong_Kong date). */
  festivalCard: ReactNode;
}) {
  const today = todayIsoHkt();
  const [data, setData] = useState<DashboardData | null>(initial);
  const [date, setDate] = useState<string>(initial?.date ?? today);
  const [station, setStation] = useState<string>(initial?.station.code ?? "QUB");
  const [unit, setUnit] = useState<"m" | "ft">("m");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const requestId = useRef(0);

  const load = useCallback(async (nextDate: string, nextStation: string) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/dashboard?date=${nextDate}&station=${nextStation}`, { cache: "no-store" });
      const payload = (await response.json()) as DashboardData & { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "未能載入資料");
      if (id === requestId.current) setData(payload);
    } catch (caught) {
      if (id === requestId.current) {
        setError(caught instanceof Error ? caught.message : "未能連接香港天文台開放數據，請稍後再試。");
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  // First render without server data (HKO unreachable during SSR): try from the browser.
  useEffect(() => {
    if (!initial) void load(date, station);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Silent refresh for the live view.
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (!data?.isToday) return;
      void load(date, station);
    }, 10 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [data?.isToday, date, station, load]);

  const changeDate = (nextDate: string) => {
    setDate(nextDate);
    void load(nextDate, station);
  };

  const changeStation = (nextStation: string) => {
    setStation(nextStation);
    void load(date, nextStation);
  };

  const refresh = () => {
    void load(date, station);
  };

  const minDate = addDaysIso(today, -3);
  const maxDate = addDaysIso(today, 90);

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-[-10%] h-[520px] w-[520px] rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="absolute right-[-12%] top-[8%] h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-[120px]" />
        <div className="float-slow absolute bottom-[-10%] left-[35%] h-[420px] w-[520px] rounded-full bg-teal-500/10 blur-[130px]" />
      </div>

      <Header data={data} loading={loading} onRefresh={refresh} />

      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-[88px_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[100px_minmax(0,1fr)]">
          <Rail />

          <main className="min-w-0 space-y-4 pb-4 sm:space-y-5">
            {error && (
              <div className="flex flex-col gap-2 rounded-2xl border border-rose-300/25 bg-rose-500/[0.08] px-4 py-3 text-[12px] text-rose-100 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-start gap-2">
                  <AlertIcon size={15} className="mt-0.5 shrink-0" />
                  {error}
                </span>
                <button
                  type="button"
                  onClick={refresh}
                  className="focus-ring flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200/30 px-2.5 py-1.5 text-[11px] text-rose-50 transition hover:bg-rose-400/10"
                >
                  <RefreshIcon size={12} /> 重試
                </button>
              </div>
            )}

            {data ? (
              <>
                <SkyHero data={data} />
                <TidePanel
                  data={data}
                  date={date}
                  stationCode={station}
                  unit={unit}
                  loading={loading}
                  minDate={minDate}
                  maxDate={maxDate}
                  onDateChange={changeDate}
                  onStationChange={changeStation}
                  onUnitChange={setUnit}
                />
                <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
                  <VisibilityCard data={data} />
                  <StargazingCard data={data} />
                </div>
                <TomboloCard data={data} />
                {festivalCard}
                <NineNight data={data} />
                <SiteFooter data={data} />
              </>
            ) : (
              <>
                <LoadingShell />
                {festivalCard}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function LoadingShell() {
  return (
    <div className="space-y-4 sm:space-y-5" aria-busy="true" aria-live="polite">
      <div className="glass flex h-[420px] items-center justify-center rounded-[26px]">
        <div className="flex flex-col items-center gap-3 text-slate-300">
          <RefreshIcon size={22} className="animate-spin text-teal-300" />
          <p className="text-[12px]">正在連接香港天文台開放數據…</p>
        </div>
      </div>
      <div className="glass h-[380px] animate-pulse rounded-[26px]" />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="glass h-[240px] animate-pulse rounded-[26px]" />
        <div className="glass h-[240px] animate-pulse rounded-[26px]" />
      </div>
    </div>
  );
}
