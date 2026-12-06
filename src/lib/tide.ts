/**
 * Tide curve and tombolo helpers.
 *
 * HKO HHOT returns 24 hourly heights for 01:00 … 24:00 local time. To draw a
 * curve that starts at 00:00 we prepend the previous day's 24:00 value, which
 * the dashboard fetches alongside. Heights are metres above chart datum.
 */
import { formatMinutes } from "./time";

export interface TidePoint {
  minute: number;
  height: number;
}

export interface TideStats {
  min: number;
  max: number;
  range: number;
}

export function buildTideSeries(previousDayLastHeight: number | null, heights: number[]): TidePoint[] {
  if (heights.length === 0) return [];
  const points: TidePoint[] = [];
  if (previousDayLastHeight != null && Number.isFinite(previousDayLastHeight)) {
    points.push({ minute: 0, height: previousDayLastHeight });
  }
  heights.forEach((height, index) => {
    const minute = (index + 1) * 60;
    if (!Number.isFinite(height)) return;
    points.push({ minute, height });
  });
  if (points.length > 0 && points[points.length - 1].minute < 1440) {
    const last = points[points.length - 1];
    points.push({ minute: 1440, height: last.height });
  }
  return points;
}

export function heightAt(series: TidePoint[], minute: number): number | null {
  if (series.length === 0) return null;
  const clamped = Math.max(series[0].minute, Math.min(1440, minute));
  for (let index = 0; index < series.length - 1; index += 1) {
    const a = series[index];
    const b = series[index + 1];
    if (clamped >= a.minute && clamped <= b.minute) {
      if (b.minute === a.minute) return b.height;
      const ratio = (clamped - a.minute) / (b.minute - a.minute);
      return a.height + (b.height - a.height) * ratio;
    }
  }
  return series[series.length - 1].height;
}

export function tideStats(series: TidePoint[]): TideStats {
  const heights = series.map((point) => point.height);
  const min = Math.min(...heights);
  const max = Math.max(...heights);
  return { min, max, range: max - min };
}

export type TideTrend = "rising" | "falling" | "slack";

export function tideTrend(series: TidePoint[], minute: number): TideTrend {
  const now = heightAt(series, minute);
  const later = heightAt(series, minute + 20);
  if (now == null || later == null) return "slack";
  const delta = later - now;
  if (delta > 0.03) return "rising";
  if (delta < -0.03) return "falling";
  return "slack";
}

/* -------------------------------------------------------------------- tombolo */

/** Sharp Island (橋咀洲) reference thresholds, metres above chart datum. */
export const TOMBOLO_THRESHOLDS = {
  /** Below this the sand bar is normally exposed and walkable. */
  walkable: 1.0,
  /** Between walkable and this, the bar is shallow — cross with care. */
  shallow: 1.4,
} as const;

export type TomboloClass = "walkable" | "shallow" | "submerged";

export function classifyTombolo(height: number): TomboloClass {
  if (height < TOMBOLO_THRESHOLDS.walkable) return "walkable";
  if (height < TOMBOLO_THRESHOLDS.shallow) return "shallow";
  return "submerged";
}

export const TOMBOLO_LABEL: Record<TomboloClass, { tc: string; en: string; tone: string }> = {
  walkable: { tc: "可通行", en: "Walkable", tone: "emerald" },
  shallow: { tc: "注意・淺水", en: "Shallow", tone: "amber" },
  submerged: { tc: "勿行・已被淹沒", en: "Submerged", tone: "rose" },
};

export interface TomboloWindow {
  start: number;
  end: number;
  kind: TomboloClass;
}

/**
 * Segment the day into contiguous tombolo states. `end` is exclusive in
 * minutes; a window 540–640 means 09:00 up to (not including) 10:40.
 */
export function tomboloWindows(series: TidePoint[]): TomboloWindow[] {
  if (series.length === 0) return [];
  const windows: TomboloWindow[] = [];
  let currentKind = classifyTombolo(heightAt(series, 0) ?? 0);
  let start = 0;

  for (let minute = 1; minute <= 1440; minute += 1) {
    const kind = classifyTombolo(heightAt(series, minute) ?? 0);
    if (kind !== currentKind) {
      windows.push({ start, end: minute, kind: currentKind });
      currentKind = kind;
      start = minute;
    }
  }
  windows.push({ start, end: 1440, kind: currentKind });
  return windows;
}

export function statusAt(series: TidePoint[], minute: number): { kind: TomboloClass; height: number } {
  const height = heightAt(series, minute) ?? 0;
  return { kind: classifyTombolo(height), height };
}

/** The window covering `minute`, else the next one of the requested kinds. */
export function nextWindow(
  windows: TomboloWindow[],
  minute: number,
  kinds: TomboloClass[] = ["walkable"],
): TomboloWindow | null {
  const covering = windows.find((window) => window.kind && window.start <= minute && minute < window.end && kinds.includes(window.kind));
  if (covering) return covering;
  return windows.find((window) => window.start > minute && kinds.includes(window.kind)) ?? null;
}

/** Trim a window to the part that falls in daylight. */
export function clipToDaylight(window: TomboloWindow, sunrise: number, sunset: number): TomboloWindow | null {
  const start = Math.max(window.start, sunrise);
  const end = Math.min(window.end, sunset);
  if (end - start < 20) return null;
  return { ...window, start, end };
}

export function daylightTomboloWindows(windows: TomboloWindow[], sunrise: number, sunset: number): TomboloWindow[] {
  return windows
    .map((window) => clipToDaylight(window, sunrise, sunset))
    .filter((window): window is TomboloWindow => window !== null);
}

export function formatWindow(window: { start: number; end: number }): string {
  return `${formatMinutes(window.start)}–${formatMinutes(window.end === 1440 ? 1440 : window.end)}`;
}
