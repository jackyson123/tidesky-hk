import { describe, expect, it } from "vitest";
import {
  HkoError,
  parseCurrentWeather,
  parseForecast,
  parseHighLowTides,
  parseHourlyTide,
  parseMoonTable,
  parseSunTable,
  parseVisibility,
  weatherKind,
} from "@/lib/hko";

describe("SRS / MRS parsing", () => {
  it("reads sunrise, transit and sunset rows", () => {
    const table = parseSunTable({
      fields: ["YYYY-MM-DD", "RISE", "TRAN.", "SET"],
      data: [
        ["2026-12-06", "06:49", "12:14", "17:39"],
        ["2026-12-07", "06:50", "12:14", "17:39"],
      ],
    });
    expect(table.get("2026-12-06")).toEqual({ sunrise: 409, transit: 734, sunset: 1059 });
    expect(table.size).toBe(2);
  });

  it("keeps blank moonrise/moonset as null", () => {
    const table = parseMoonTable({
      fields: ["YYYY-MM-DD", "RISE", "TRAN.", "SET"],
      data: [["2026-01-03", "17:41", "", "06:50"]],
    });
    expect(table.get("2026-01-03")).toEqual({ moonrise: 1061, transit: null, moonset: 410 });
  });

  it("rejects a payload without rows", () => {
    expect(() => parseSunTable({ fields: [] })).toThrow(HkoError);
  });
});

describe("HHOT parsing", () => {
  it("reads 24 hourly heights for 01:00–24:00", () => {
    const heights = Array.from({ length: 24 }, (_, index) => (index / 100).toFixed(2));
    const parsed = parseHourlyTide({
      fields: ["MM", "DD", "01", "02", "03"],
      data: [["12", "06", ...heights]],
    });
    expect(parsed.month).toBe(12);
    expect(parsed.day).toBe(6);
    expect(parsed.heights).toHaveLength(24);
    expect(parsed.heights[0]).toBeCloseTo(0, 5);
    expect(parsed.heights[23]).toBeCloseTo(0.23, 5);
  });

  it("throws on incomplete rows", () => {
    expect(() => parseHourlyTide({ data: [["12", "06", "1.0"]] })).toThrow(HkoError);
  });
});

describe("HLT parsing", () => {
  it("reads four extremes and labels high vs low", () => {
    const extremes = parseHighLowTides({
      fields: ["Month", "Date", "Time", "Height(m)"],
      data: [["12", "06", "0148", "1.01", "0835", "1.61", "1235", "0.90", "1951", "2.10"]],
    });
    expect(extremes).toHaveLength(4);
    expect(extremes.map((extreme) => extreme.kind)).toEqual(["low", "high", "low", "high"]);
    expect(extremes[1]).toEqual({ minutes: 515, height: 1.61, kind: "high" });
  });

  it("skips empty pairs and still alternates correctly", () => {
    const extremes = parseHighLowTides({
      data: [["12", "06", "0148", "1.01", "", "", "0835", "1.61", "1951", "2.10"]],
    });
    expect(extremes.map((extreme) => extreme.kind)).toEqual(["low", "high", "low"]);
  });

  it("throws when no usable extreme remains", () => {
    expect(() => parseHighLowTides({ data: [["12", "06", "", ""]] })).toThrow(HkoError);
  });
});

describe("LTMV parsing", () => {
  it("reads the four visibility stations", () => {
    const readings = parseVisibility({
      fields: ["\ufeff日期時間", "自動氣象站", "十分鐘平均能見度"],
      data: [
        ["202612062140", "中環", "16 公里"],
        ["202612062140", "赤鱲角", "50 公里"],
        ["202612062140", "西灣河", "23 公里"],
        ["202612062140", "橫瀾島", "7 公里"],
      ],
    });
    expect(readings).toHaveLength(4);
    expect(readings[0]).toEqual({ observedAt: "202612062140", station: "中環", km: 16 });
    expect(readings[3].km).toBe(7);
  });

  it("handles 'less than' visibility wording", () => {
    const readings = parseVisibility({ data: [["202612062140", "中環", "少於 1 公里"]] });
    expect(readings[0].km).toBe(0.5);
  });
});

describe("current weather parsing", () => {
  it("picks the Observatory's own reading", () => {
    const current = parseCurrentWeather({
      temperature: { data: [{ place: "京士柏", value: 25 }, { place: "香港天文台", value: 26 }] },
      humidity: { data: [{ place: "香港天文台", value: 89 }] },
      icon: [76],
      updateTime: "2026-12-06T21:02:00+08:00",
    });
    expect(current.temperature).toBe(26);
    expect(current.humidity).toBe(89);
    expect(current.icon).toBe(76);
    expect(weatherKind(76)).toBe("mist");
  });
});

describe("9-day forecast parsing", () => {
  it("normalises dates and keeps the PSR", () => {
    const forecast = parseForecast({
      updateTime: "2026-12-06T18:00:00+08:00",
      generalSituation: "潮濕偏南氣流…",
      weatherForecast: [
        {
          forecastDate: "20261207",
          week: "星期一",
          forecastWeather: "短暫時間有陽光，有一兩陣驟雨。",
          forecastMaxtemp: { value: 28, unit: "C" },
          forecastMintemp: { value: 25, unit: "C" },
          forecastMaxrh: { value: 95, unit: "percent" },
          forecastMinrh: { value: 80, unit: "percent" },
          ForecastIcon: 54,
          PSR: "低",
        },
      ],
    });
    expect(forecast.days[0].date).toBe("2026-12-07");
    expect(forecast.days[0].maxTemp).toBe(28);
    expect(forecast.days[0].psr).toBe("低");
    expect(forecast.generalSituation).toContain("潮濕");
  });

  it("throws on an empty forecast", () => {
    expect(() => parseForecast({ weatherForecast: [] })).toThrow(HkoError);
  });
});
