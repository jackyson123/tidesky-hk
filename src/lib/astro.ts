/**
 * Solar and lunar maths for Hong Kong, using the NOAA solar position
 * algorithm and the low-precision lunar terms from Meeus, *Astronomical
 * Algorithms* (ch. 47/48). Accuracy is a few seconds to a couple of minutes,
 * which is what a golden-hour countdown needs; HKO's own SRS/MRS times are
 * used for display whenever they are available.
 */
import { hktInstant } from "./time";

export const HK_LAT = 22.3027;
export const HK_LON = 114.1741;

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const SYNODIC_MONTH = 29.530_588_853;

export const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

export function julianDay(date: Date): number {
  return date.getTime() / 86_400_000 + 2_440_587.5;
}

function sunEclipticLongitude(T: number): number {
  const L0 = norm360(280.46646 + T * (36_000.76983 + 0.0003032 * T));
  const M = 357.52911 + T * (35_999.05 - 0.0001537 * T);
  const C =
    Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * RAD) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  return trueLong - 0.00569 - 0.00478 * Math.sin(omega * RAD);
}

export interface SolarPosition {
  /** Degrees above the horizon (negative at night). */
  elevation: number;
  /** Degrees clockwise from true north. */
  azimuth: number;
  declination: number;
  equationOfTime: number;
}

export function solarPosition(date: Date, lat = HK_LAT, lon = HK_LON): SolarPosition {
  const T = (julianDay(date) - 2_451_545) / 36_525;
  const L0 = norm360(280.46646 + T * (36_000.76983 + 0.0003032 * T));
  const M = 357.52911 + T * (35_999.05 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const omega = 125.04 - 1934.136 * T;
  const lambda = sunEclipticLongitude(T);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
  const declination = Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD)) * DEG;

  const y = Math.tan((eps * RAD) / 2) ** 2;
  const eqRad =
    y * Math.sin(2 * L0 * RAD) -
    2 * e * Math.sin(M * RAD) +
    4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD) -
    0.5 * y * y * Math.sin(4 * L0 * RAD) -
    1.25 * e * e * Math.sin(2 * M * RAD);
  const equationOfTime = 4 * eqRad * DEG; // minutes

  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const trueSolarTime = ((utcMinutes + equationOfTime + 4 * lon) % 1440 + 1440) % 1440;
  let hourAngle = trueSolarTime / 4 - 180;
  if (hourAngle < -180) hourAngle += 360;

  const sinLat = Math.sin(lat * RAD);
  const cosLat = Math.cos(lat * RAD);
  const sinDec = Math.sin(declination * RAD);
  const cosDec = Math.cos(declination * RAD);
  const cosH = Math.cos(hourAngle * RAD);
  const sinElevation = sinLat * sinDec + cosLat * cosDec * cosH;
  const elevation = Math.asin(Math.max(-1, Math.min(1, sinElevation))) * DEG;

  const cosAz = (sinDec - sinLat * Math.sin(elevation * RAD)) / (cosLat * Math.cos(elevation * RAD) || 1e-9);
  let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAz))) * DEG;
  if (hourAngle > 0) azimuth = 360 - azimuth;

  return { elevation, azimuth, declination, equationOfTime };
}

export function solarElevation(iso: string, minutes: number, lat = HK_LAT, lon = HK_LON): number {
  return solarPosition(hktInstant(iso, minutes), lat, lon).elevation;
}

/**
 * Times (minutes after HKT midnight) at which the sun's centre crosses
 * `target` degrees of elevation. A 2-minute scan plus bisection lands well
 * inside the precision of the HKO rounding (whole minutes).
 */
export function solarCrossings(iso: string, target: number, lat = HK_LAT, lon = HK_LON): { rising: number[]; setting: number[] } {
  const rising: number[] = [];
  const setting: number[] = [];
  const step = 2;
  let prev = solarElevation(iso, 0, lat, lon) - target;

  for (let t = step; t <= 1440; t += step) {
    const current = solarElevation(iso, t, lat, lon) - target;
    if (prev <= 0 && current > 0) rising.push(refine(iso, target, t - step, t, lat, lon));
    if (prev >= 0 && current < 0) setting.push(refine(iso, target, t - step, t, lat, lon));
    prev = current;
  }
  return { rising, setting };
}

function refine(iso: string, target: number, lo: number, hi: number, lat: number, lon: number): number {
  let a = lo;
  let b = hi;
  const fa = solarElevation(iso, a, lat, lon) - target;
  for (let i = 0; i < 22; i += 1) {
    const mid = (a + b) / 2;
    const fm = solarElevation(iso, mid, lat, lon) - target;
    if (fm * fa <= 0) b = mid;
    else a = mid;
  }
  return (a + b) / 2;
}

export interface SunTimes {
  sunrise: number;
  sunset: number;
  transit: number;
  source: "hko" | "computed";
}

/** Solar noon and sunrise/sunset by the standard −0.833° horizon. */
export function computeSunTimes(iso: string, lat = HK_LAT, lon = HK_LON): SunTimes {
  const crossings = solarCrossings(iso, -0.833, lat, lon);
  const sunrise = crossings.rising[0] ?? 6 * 60;
  const sunset = crossings.setting[crossings.setting.length - 1] ?? 18 * 60;
  let transit = (sunrise + sunset) / 2;
  let best = -90;
  for (let t = sunrise; t <= sunset; t += 5) {
    const elevation = solarElevation(iso, t, lat, lon);
    if (elevation > best) {
      best = elevation;
      transit = t;
    }
  }
  return { sunrise, sunset, transit, source: "computed" };
}

export interface SkyWindows {
  /** [start, end] minutes; morning golden ends at the +6° crossing. */
  morningGolden: [number, number];
  /** Evening golden runs from the +6° crossing to sunset. */
  eveningGolden: [number, number];
  /** Blue hour: sun between −6° and −4°. */
  morningBlue: [number, number];
  eveningBlue: [number, number];
  /** Astronomical twilight (sun −18°). */
  dawn: number;
  dusk: number;
  /** Civil twilight (sun −6°). */
  civilDawn: number;
  civilDusk: number;
}

export function skyWindows(iso: string, sun: SunTimes, lat = HK_LAT, lon = HK_LON): SkyWindows {
  const plus6 = solarCrossings(iso, 6, lat, lon);
  const minus4 = solarCrossings(iso, -4, lat, lon);
  const minus6 = solarCrossings(iso, -6, lat, lon);
  const minus18 = solarCrossings(iso, -18, lat, lon);

  const goldenEndMorning = plus6.rising[0] ?? sun.sunrise + 35;
  const goldenStartEvening = plus6.setting[0] ?? sun.sunset - 35;

  return {
    morningGolden: [sun.sunrise, Math.max(goldenEndMorning, sun.sunrise + 5)],
    eveningGolden: [Math.min(goldenStartEvening, sun.sunset - 5), sun.sunset],
    morningBlue: [minus6.rising[0] ?? sun.sunrise - 26, minus4.rising[0] ?? sun.sunrise - 12],
    eveningBlue: [minus4.setting[0] ?? sun.sunset + 12, minus6.setting[0] ?? sun.sunset + 26],
    dawn: minus18.rising[0] ?? sun.sunrise - 80,
    dusk: minus18.setting[0] ?? sun.sunset + 80,
    civilDawn: minus6.rising[0] ?? sun.sunrise - 26,
    civilDusk: minus6.setting[0] ?? sun.sunset + 26,
  };
}

export type SkyEventKind = "golden" | "blue" | "sunrise" | "sunset";

export interface SkyEvent {
  kind: SkyEventKind;
  label: string;
  labelEn: string;
  start: number;
  end: number;
}

export function skyEvents(windows: SkyWindows, sun: SunTimes): SkyEvent[] {
  return [
    { kind: "golden", label: "早上黃金時段", labelEn: "Morning golden hour", start: windows.morningGolden[0], end: windows.morningGolden[1] },
    { kind: "sunrise", label: "日出", labelEn: "Sunrise", start: sun.sunrise, end: sun.sunrise },
    { kind: "blue", label: "早上藍調時段", labelEn: "Morning blue hour", start: windows.morningBlue[0], end: windows.morningBlue[1] },
    { kind: "golden", label: "黃昏黃金時段", labelEn: "Golden hour", start: windows.eveningGolden[0], end: windows.eveningGolden[1] },
    { kind: "sunset", label: "日落", labelEn: "Sunset", start: sun.sunset, end: sun.sunset },
    { kind: "blue", label: "黃昏藍調時段", labelEn: "Blue hour", start: windows.eveningBlue[0], end: windows.eveningBlue[1] },
  ];
}

export interface MoonPhase {
  /** Degrees of lunar age: 0 new, 90 first quarter, 180 full, 270 last quarter. */
  elongation: number;
  /** 0–1 illuminated fraction of the disc. */
  illumination: number;
  ageDays: number;
  waxing: boolean;
  nameTc: string;
  nameEn: string;
  emoji: string;
}

export function moonElongation(date: Date): number {
  const T = (julianDay(date) - 2_451_545) / 36_525;
  const Lp = norm360(218.316 + 481_267.881 * T);
  const D = norm360(297.85 + 445_267.112 * T);
  const M = norm360(357.529 + 35_999.05 * T);
  const Mp = norm360(134.963 + 477_198.868 * T);
  const F = norm360(93.272 + 483_202.018 * T);
  const moonLong =
    Lp +
    6.289 * Math.sin(Mp * RAD) +
    1.274 * Math.sin((2 * D - Mp) * RAD) +
    0.658 * Math.sin(2 * D * RAD) +
    0.214 * Math.sin(2 * Mp * RAD) -
    0.186 * Math.sin(M * RAD) -
    0.114 * Math.sin(2 * F * RAD);
  return norm360(moonLong - sunEclipticLongitude(T));
}

export function moonPhase(date: Date): MoonPhase {
  const elongation = moonElongation(date);
  const illumination = (1 - Math.cos(elongation * RAD)) / 2;
  const waxing = elongation < 180;
  const { nameTc, nameEn, emoji } = phaseName(elongation);
  return { elongation, illumination, ageDays: (elongation / 360) * SYNODIC_MONTH, waxing, nameTc, nameEn, emoji };
}

export function phaseName(elongation: number): { nameTc: string; nameEn: string; emoji: string } {
  const e = norm360(elongation);
  if (e < 11.25 || e >= 348.75) return { nameTc: "新月", nameEn: "New Moon", emoji: "🌑" };
  if (e < 78.75) return { nameTc: "娥眉月", nameEn: "Waxing Crescent", emoji: "🌒" };
  if (e < 101.25) return { nameTc: "上弦月", nameEn: "First Quarter", emoji: "🌓" };
  if (e < 168.75) return { nameTc: "盈凸月", nameEn: "Waxing Gibbous", emoji: "🌔" };
  if (e < 191.25) return { nameTc: "滿月", nameEn: "Full Moon", emoji: "🌕" };
  if (e < 258.75) return { nameTc: "虧凸月", nameEn: "Waning Gibbous", emoji: "🌖" };
  if (e < 281.25) return { nameTc: "下弦月", nameEn: "Last Quarter", emoji: "🌗" };
  return { nameTc: "殘月", nameEn: "Waning Crescent", emoji: "🌘" };
}

/** Next time the elongation reaches `target` degrees (0 = new, 180 = full). */
export function nextMoonPhase(date: Date, target: 0 | 180): Date {
  const step = 6 * 3_600_000;
  let previous = date.getTime();
  let previousDiff = norm360(moonElongation(new Date(previous)) - target);

  for (let i = 0; i < 160; i += 1) {
    const next = previous + step;
    const diff = norm360(moonElongation(new Date(next)) - target);
    if (diff < previousDiff && previousDiff > 300) {
      let lo = previous;
      let hi = next;
      for (let k = 0; k < 40; k += 1) {
        const mid = (lo + hi) / 2;
        if (norm360(moonElongation(new Date(mid)) - target) > 180) lo = mid;
        else hi = mid;
      }
      return new Date(hi);
    }
    previous = next;
    previousDiff = diff;
  }
  return new Date(previous);
}

/** Sun elevation at a given instant (helper for tests and UI labels). */
export function isNight(date: Date, lat = HK_LAT, lon = HK_LON): boolean {
  return solarPosition(date, lat, lon).elevation < -0.833;
}
