import { describe, expect, it } from "vitest";
import {
  FESTIVALS,
  countdownLabel,
  hongKongToday,
  nextFestival,
} from "@/lib/festival-countdown.mjs";
import festivalsJson from "@/lib/festivals.json";

// Converted from the contributor's node test (19 assertions), verified
// against the Hong Kong Observatory Gregorian–Lunar conversion tables
// (T2026c / T2027c / T2028c / T2029c) on 2026-12-28.
describe("lunar festival countdown", () => {
  it("embedded data matches festivals.json, sorted with unique dates", () => {
    expect(festivalsJson.festivals).toEqual(FESTIVALS);
    expect(FESTIVALS.every((f, i) => i === 0 || FESTIVALS[i - 1].date < f.date)).toBe(true);
  });

  it("key dates match the HKO conversion tables", () => {
    const has = (name: string, date: string) =>
      FESTIVALS.some((f) => f.name === name && f.date === date);
    expect(has("農曆新年", "2027-02-06")).toBe(true);
    expect(has("元宵節", "2027-02-20")).toBe(true);
    expect(has("清明節", "2027-04-05")).toBe(true);
    expect(has("端午節", "2028-05-28")).toBe(true); // 正五月初五， before 閏五月
    expect(has("中秋節", "2028-10-03")).toBe(true);
    expect(has("冬至", "2026-12-22")).toBe(true);
    expect(has("送神", "2027-01-31")).toBe(true); // 臘月廿四
    expect(has("送神", "2029-02-07")).toBe(true); // 臘月廿四 (2029-02-06 is 廿三)
    expect(has("除夕", "2027-02-05")).toBe(true); // 臘月廿九， no 年三十 that year
  });

  it("counts down, marks today, and rolls to the next festival", () => {
    const r = nextFestival("2026-12-28");
    expect(r?.name).toBe("送神");
    expect(r?.daysUntil).toBe(34);

    const today = nextFestival("2027-01-31");
    expect(today?.name).toBe("送神");
    expect(today?.isToday).toBe(true);
    expect(countdownLabel(today)).toBe("就係今日");

    const next = nextFestival("2027-02-01");
    expect(next?.name).toBe("除夕");
    expect(next?.daysUntil).toBe(4);

    expect(nextFestival("2027-02-05")?.isToday).toBe(true);
    expect(nextFestival("2027-02-06")?.name).toBe("農曆新年");

    const tomorrow = nextFestival("2027-02-19");
    expect(tomorrow?.name).toBe("元宵節");
    expect(countdownLabel(tomorrow)).toBe("聽日就到");
  });

  it("returns null once the embedded table runs out", () => {
    expect(nextFestival("2029-02-28")).toBeNull();
    expect(countdownLabel(null)).toBe("節日資料待更新");
  });

  it("uses the Hong Kong date regardless of server timezone", () => {
    expect(hongKongToday(new Date("2026-12-28T16:30:00Z"))).toBe("2026-12-29");
  });
});
