import { describe, expect, it } from "vitest";
import {
  buildTideSeries,
  classifyTombolo,
  daylightTomboloWindows,
  formatWindow,
  heightAt,
  nextWindow,
  tideStats,
  tideTrend,
  tomboloWindows,
} from "@/lib/tide";

const HEIGHTS = [
  1.05, 1.01, 1.06, 1.13, 1.23, 1.35, 1.5, 1.59, 1.6, 1.53, 1.42, 1.33, 1.33, 1.46, 1.7, 1.95, 2.14, 2.25, 2.32,
  2.33, 2.21, 1.98, 1.66, 1.32,
];

/** A Tai Miu Wan-like day that crosses all three tombolo states. */
const LOW_HEIGHTS = [
  0.88, 0.72, 0.62, 0.66, 0.78, 0.95, 1.12, 1.3, 1.45, 1.52, 1.48, 1.38, 1.22, 1.05, 0.92, 0.85, 0.9, 1.05, 1.25,
  1.42, 1.55, 1.5, 1.32, 1.1,
];

describe("tide series", () => {
  it("prepends the previous day's 24:00 value so the curve starts at 00:00", () => {
    const series = buildTideSeries(1.12, HEIGHTS);
    expect(series[0]).toEqual({ minute: 0, height: 1.12 });
    expect(series[1].minute).toBe(60);
    expect(series[series.length - 1].minute).toBe(1440);
    expect(series).toHaveLength(25);
  });

  it("still produces a full curve when the previous day is missing", () => {
    const series = buildTideSeries(null, HEIGHTS);
    expect(series[0].minute).toBe(60);
    expect(series[series.length - 1].minute).toBe(1440);
  });

  it("interpolates between hourly heights", () => {
    const series = buildTideSeries(1.0, HEIGHTS);
    expect(heightAt(series, 60)).toBeCloseTo(1.05, 5);
    expect(heightAt(series, 90)).toBeCloseTo(1.03, 5);
    expect(heightAt(series, 0)).toBeCloseTo(1.0, 5);
    expect(heightAt(series, 5000)).toBeCloseTo(1.32, 5);
  });

  it("reports the day's range", () => {
    const series = buildTideSeries(1.12, HEIGHTS);
    const stats = tideStats(series);
    expect(stats.min).toBeCloseTo(1.01, 5);
    expect(stats.max).toBeCloseTo(2.33, 5);
    expect(stats.range).toBeCloseTo(1.32, 5);
  });

  it("detects rising and falling water", () => {
    const series = buildTideSeries(1.12, HEIGHTS);
    expect(tideTrend(series, 4 * 60)).toBe("rising");
    expect(tideTrend(series, 10 * 60)).toBe("falling");
  });
});

describe("tombolo reference thresholds", () => {
  it("classifies the three states on the documented cut-offs", () => {
    expect(classifyTombolo(0.4)).toBe("walkable");
    expect(classifyTombolo(0.999)).toBe("walkable");
    expect(classifyTombolo(1.0)).toBe("shallow");
    expect(classifyTombolo(1.399)).toBe("shallow");
    expect(classifyTombolo(1.4)).toBe("submerged");
    expect(classifyTombolo(2.3)).toBe("submerged");
  });

  it("covers the whole day with contiguous windows", () => {
    const series = buildTideSeries(0.9, LOW_HEIGHTS);
    const windows = tomboloWindows(series);
    expect(windows[0].start).toBe(0);
    expect(windows[windows.length - 1].end).toBe(1440);
    for (let index = 1; index < windows.length; index += 1) {
      expect(windows[index].start).toBe(windows[index - 1].end);
    }
    expect(windows.some((window) => window.kind === "walkable")).toBe(true);
    expect(windows.some((window) => window.kind === "submerged")).toBe(true);
  });

  it("finds the next usable window from a given minute", () => {
    const series = buildTideSeries(0.9, LOW_HEIGHTS);
    const windows = tomboloWindows(series);
    const next = nextWindow(windows, 600, ["walkable"]);
    expect(next).not.toBeNull();
    expect(next!.start).toBeGreaterThan(600);
    expect(next!.kind).toBe("walkable");
  });

  it("clips windows to daylight and drops slivers", () => {
    const series = buildTideSeries(0.9, LOW_HEIGHTS);
    const daylight = daylightTomboloWindows(tomboloWindows(series), 6 * 60 + 49, 17 * 60 + 39);
    for (const window of daylight) {
      expect(window.start).toBeGreaterThanOrEqual(6 * 60 + 49);
      expect(window.end).toBeLessThanOrEqual(17 * 60 + 39);
      expect(window.end - window.start).toBeGreaterThanOrEqual(20);
    }
  });

  it("formats windows for the UI", () => {
    expect(formatWindow({ start: 555, end: 700 })).toBe("09:15–11:40");
  });
});
