import { describe, expect, it } from "vitest";
import {
  bestViewingWindow,
  clarityFromText,
  forecastNightScore,
  humidityScore,
  moonScore,
  scoreStargazing,
  starCount,
  visibilityScore,
} from "@/lib/stargazing";

describe("clarity from the Observatory's wording", () => {
  it("ranks clear wording above cloudy wording above rain", () => {
    const clear = clarityFromText("天晴，日間乾燥。");
    const sunny = clarityFromText("部分時間有陽光。");
    const cloudy = clarityFromText("大致多雲。");
    const rain = clarityFromText("多雲，有幾陣雨。");
    expect(clear).toBeGreaterThan(sunny);
    expect(sunny).toBeGreaterThan(cloudy);
    expect(cloudy).toBeGreaterThan(rain);
  });

  it("caps the score when showers or storms are mentioned", () => {
    expect(clarityFromText("天晴，稍後有雷暴。")).toBeLessThanOrEqual(16);
    expect(clarityFromText("短暫時間有陽光，有一兩陣驟雨。")).toBeLessThanOrEqual(42);
  });

  it("penalises haze and low visibility", () => {
    expect(clarityFromText("大致多雲，有煙霞。")).toBeLessThan(clarityFromText("大致多雲。"));
  });
});

describe("factor scores", () => {
  it("keeps visibility monotonic and inside 0–100", () => {
    expect(visibilityScore(50)).toBeGreaterThan(visibilityScore(20));
    expect(visibilityScore(20)).toBeGreaterThan(visibilityScore(5));
    expect(visibilityScore(0)).toBeLessThanOrEqual(5);
    expect(visibilityScore(100)).toBe(100);
  });

  it("drops with humidity", () => {
    expect(humidityScore(60)).toBeGreaterThan(humidityScore(80));
    expect(humidityScore(80)).toBeGreaterThan(humidityScore(95));
    expect(humidityScore(95)).toBeGreaterThanOrEqual(10);
  });

  it("gives a new moon full marks and a full moon the floor", () => {
    expect(moonScore(0)).toBe(100);
    expect(moonScore(1)).toBeLessThanOrEqual(12);
  });
});

describe("overall score", () => {
  it("stays inside 1–99 and rates better conditions higher", () => {
    const good = scoreStargazing({ sky: 90, visibilityKm: 40, humidity: 60, moonIllumination: 0.05 });
    const bad = scoreStargazing({ sky: 20, visibilityKm: 2, humidity: 95, moonIllumination: 0.98 });
    expect(good.score).toBeGreaterThan(bad.score);
    expect(good.score).toBeLessThanOrEqual(99);
    expect(bad.score).toBeGreaterThanOrEqual(1);
    expect(good.rating.en).toBe("Excellent");
    expect(bad.rating.en).toBe("Poor");
  });

  it("weights the sky most heavily", () => {
    const base = scoreStargazing({ sky: 50, visibilityKm: 20, humidity: 75, moonIllumination: 0.4 });
    const clearer = scoreStargazing({ sky: 90, visibilityKm: 20, humidity: 75, moonIllumination: 0.4 });
    const wetter = scoreStargazing({ sky: 50, visibilityKm: 20, humidity: 100, moonIllumination: 0.4 });
    expect(clearer.score - base.score).toBeGreaterThan(Math.abs(base.score - wetter.score));
  });

  it("maps scores to 1–5 stars", () => {
    expect(starCount(90)).toBe(5);
    expect(starCount(72)).toBe(4);
    expect(starCount(56)).toBe(3);
    expect(starCount(41)).toBe(2);
    expect(starCount(10)).toBe(1);
  });

  it("scores a forecast night from text, icon, humidity and moon", () => {
    const clearNight = forecastNightScore({
      text: "天晴。",
      icon: 50,
      humidity: 65,
      moonIllumination: 0.05,
    });
    const wetNight = forecastNightScore({
      text: "多雲，有幾陣雨。",
      icon: 62,
      humidity: 95,
      moonIllumination: 0.9,
    });
    expect(clearNight.score).toBeGreaterThan(wetNight.score);
    expect(clearNight.stars).toBeGreaterThanOrEqual(4);
    expect(wetNight.stars).toBeLessThanOrEqual(2);
  });
});

describe("best viewing window", () => {
  it("stops at moonrise when the moon is bright", () => {
    const window = bestViewingWindow({
      dusk: 19 * 60,
      dawn: 5 * 60,
      moonrise: 22 * 60 + 24,
      moonsetTomorrow: null,
      illumination: 0.8,
    });
    expect(window).not.toBeNull();
    expect(window!.end % 1440).toBeCloseTo(21 * 60 + 54, 0);
    expect(window!.note).toContain("月亮升起前");
  });

  it("uses the whole night for a dark moon", () => {
    const window = bestViewingWindow({
      dusk: 19 * 60,
      dawn: 5 * 60,
      moonrise: 22 * 60,
      moonsetTomorrow: 4 * 60,
      illumination: 0.05,
    });
    expect(window!.start).toBeCloseTo(19 * 60 + 30, 0);
    expect(window!.end % 1440).toBeCloseTo(4 * 60 + 30, 0);
  });

  it("returns null when no useful window is left", () => {
    const window = bestViewingWindow({
      dusk: 19 * 60,
      dawn: 20 * 60,
      moonrise: null,
      moonsetTomorrow: null,
      illumination: 0.1,
    });
    expect(window).toBeNull();
  });
});
