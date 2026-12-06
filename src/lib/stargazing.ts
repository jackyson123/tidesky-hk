/**
 * Stargazing / photography score.
 *
 * Everything here is derived from what HKO actually publishes: the weather
 * icons and forecast wording (fnd / rhrread), the 10-minute mean visibility
 * (LTMV) and the computed moon phase. There is no invented light-pollution or
 * "seeing" figure — the four factors shown in the UI are the four inputs.
 */
import { weatherKind, type WeatherKind } from "./hko";

export interface StargazingFactors {
  /** Cloud / weather (0–100). */
  sky: number;
  /** Atmospheric transparency from visibility (0–100). */
  visibility: number;
  /** Humidity penalty (0–100). */
  humidity: number;
  /** Moonlight (0–100, 100 = new moon). */
  moon: number;
}

export interface Rating {
  tc: string;
  en: string;
  tone: "great" | "good" | "fair" | "poor";
}

export interface StargazingScore {
  score: number;
  rating: Rating;
  factors: StargazingFactors;
}

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const ICON_SKY: Record<WeatherKind, number> = {
  clear: 88,
  cloud: 52,
  rain: 28,
  storm: 14,
  mist: 34,
};

export function clarityFromIcon(icon: number | null): number {
  return ICON_SKY[weatherKind(icon)];
}

/** Read the HKO Chinese forecast wording into a 0–100 clarity figure. */
export function clarityFromText(text: string): number {
  const t = text ?? "";
  let score = 62;

  if (/天晴|晴朗/.test(t)) score = 95;
  else if (/陽光充沛/.test(t)) score = 92;
  else if (/短暫時間有陽光|部分時間有陽光|間有陽光/.test(t)) score = 76;
  else if (/天色明朗/.test(t)) score = 80;
  else if (/大致多雲/.test(t)) score = 54;
  else if (/多雲/.test(t)) score = 46;
  else if (/密雲|陰/.test(t)) score = 30;

  if (/暴雨|大雨/.test(t)) score = Math.min(score, 18);
  else if (/雷暴|雷雨/.test(t)) score = Math.min(score, 16);
  else if (/驟雨|陣雨|有雨|幾陣雨/.test(t)) score = Math.min(score, 42);

  if (/煙霞|霧/.test(t)) score -= 10;
  if (/能見度較低/.test(t)) score -= 8;
  if (/潮濕/.test(t)) score -= 4;

  return clamp(Math.round(score), 5, 98);
}

export function visibilityScore(km: number): number {
  const points: Array<[number, number]> = [
    [0, 4],
    [1, 20],
    [3, 38],
    [5, 50],
    [10, 68],
    [20, 86],
    [30, 94],
    [40, 98],
    [60, 100],
  ];
  if (!Number.isFinite(km) || km <= 0) return 4;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[index + 1];
    if (km <= x1) {
      const ratio = (km - x0) / (x1 - x0);
      return clamp(Math.round(y0 + (y1 - y0) * ratio));
    }
  }
  return 100;
}

export function humidityScore(rh: number): number {
  if (!Number.isFinite(rh)) return 70;
  return clamp(Math.round(100 - Math.max(0, rh - 55) * 1.6), 10, 100);
}

export function moonScore(illumination: number): number {
  return clamp(Math.round(100 - illumination * 88), 8, 100);
}

export function ratingFor(score: number): Rating {
  if (score >= 80) return { tc: "極佳", en: "Excellent", tone: "great" };
  if (score >= 65) return { tc: "良好", en: "Good", tone: "good" };
  if (score >= 45) return { tc: "一般", en: "Fair", tone: "fair" };
  return { tc: "較差", en: "Poor", tone: "poor" };
}

export function scoreStargazing(input: {
  sky: number;
  visibilityKm: number;
  humidity: number;
  moonIllumination: number;
}): StargazingScore {
  const factors: StargazingFactors = {
    sky: clamp(Math.round(input.sky)),
    visibility: visibilityScore(input.visibilityKm),
    humidity: humidityScore(input.humidity),
    moon: moonScore(input.moonIllumination),
  };
  const score = Math.round(factors.sky * 0.45 + factors.visibility * 0.2 + factors.humidity * 0.12 + factors.moon * 0.23);
  return { score: clamp(score, 1, 99), rating: ratingFor(clamp(score, 1, 99)), factors };
}

export function forecastNightScore(input: {
  text: string;
  icon: number | null;
  humidity: number | null;
  moonIllumination: number;
}): { score: number; sky: number; stars: number } {
  const textScore = clarityFromText(input.text);
  const iconScore = input.icon != null ? clarityFromIcon(input.icon) : textScore;
  const sky = clamp(Math.round(textScore * 0.7 + iconScore * 0.3), 5, 98);
  const humidity = humidityScore(input.humidity ?? 80);
  const moon = moonScore(input.moonIllumination);
  const score = clamp(Math.round(sky * 0.55 + humidity * 0.2 + moon * 0.25), 1, 99);
  return { score, sky, stars: starCount(score) };
}

export function starCount(score: number): number {
  if (score >= 85) return 5;
  if (score >= 70) return 4;
  if (score >= 55) return 3;
  if (score >= 40) return 2;
  return 1;
}

export interface ViewingWindow {
  start: number;
  end: number;
  note: string;
}

/**
 * Best moon-free window between astronomical dusk and dawn, from the HKO
 * moonrise/moonset times. Returns null when no useful window is left.
 */
export function bestViewingWindow(input: {
  dusk: number;
  dawn: number;
  moonrise: number | null;
  moonsetTomorrow: number | null;
  illumination: number;
}): ViewingWindow | null {
  const crossesMidnight = input.dawn <= input.dusk;
  const start = input.dusk + 30;
  let end = (crossesMidnight ? input.dawn + 1440 : input.dawn) - 30;
  let note = "天文暮光結束後至黎明前";

  if (input.illumination > 0.35 && input.moonrise != null) {
    const moonrise = input.moonrise < start ? input.moonrise + 1440 : input.moonrise;
    if (moonrise >= start + 30 && moonrise < end) {
      end = moonrise - 30;
      note = "月亮升起前";
    }
  } else if (input.illumination > 0.35 && input.moonsetTomorrow != null) {
    const moonset = input.moonsetTomorrow < start ? input.moonsetTomorrow + 1440 : input.moonsetTomorrow;
    if (moonset > start && moonset <= end) note = "全晚有月光，建議背向月亮";
  }

  if (end - start < 45) return null;
  return { start, end, note };
}
