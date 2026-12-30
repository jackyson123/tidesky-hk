"use client";

// 「黃金時間加入日曆」button for TideSky HK.
//
// Wiring (one spot, in the existing golden-hour / sunrise-sunset card):
//   <GoldenHourCalendarButton
//     initialDate={dashboardDateISO}
//     getWindows={async (dateISO) => {
//       // Reuse the existing dashboard calculation for the chosen date,
//       // e.g. fetch(`/api/dashboard?date=${dateISO}&station=${station}`)
//       // and map its golden-hour fields to:
//       // { morning: { start, end }, evening: { start, end } }
//     }}
//   />
// The windows must come from the app's existing calculation
// (morning: sunrise -> +6°, evening: +6° -> sunset); this component
// only turns them into an .ics download, entirely in the browser.

import { useState } from "react";
// @ts-expect-error plain .mjs helper without type declarations
import { downloadGoldenHourIcs } from "../lib/golden-hour-ics.mjs";

export interface GoldenWindows {
  morning?: { start: string; end: string } | null;
  evening?: { start: string; end: string } | null;
}

export default function GoldenHourCalendarButton({
  initialDate,
  getWindows,
}: {
  initialDate: string;
  getWindows: (dateISO: string) => Promise<GoldenWindows>;
}) {
  const [dateISO, setDateISO] = useState(initialDate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onExport() {
    setBusy(true);
    setError("");
    try {
      const windows = await getWindows(dateISO);
      downloadGoldenHourIcs({ dateISO, ...windows });
    } catch {
      setError("匯出失敗，請再試一次。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm" htmlFor="golden-hour-date">
        黃金時間日期
      </label>
      <input
        id="golden-hour-date"
        type="date"
        value={dateISO}
        onChange={(e) => setDateISO(e.target.value)}
        className="rounded-md border border-white/20 bg-transparent px-2 py-1 text-sm"
      />
      <button
        type="button"
        onClick={onExport}
        disabled={busy || !dateISO}
        className="rounded-md border border-amber-300/40 px-3 py-1 text-sm disabled:opacity-50"
      >
        {busy ? "準備緊…" : "📅 黃金時間加入日曆"}
      </button>
      {error ? (
        <span role="alert" className="text-sm text-red-300">
          {error}
        </span>
      ) : null}
    </div>
  );
}
