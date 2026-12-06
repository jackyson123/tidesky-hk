import {
  computeSunTimes,
  moonPhase,
  nextMoonPhase,
  solarPosition,
  skyEvents,
  skyWindows,
  type MoonPhase,
  type SkyEvent,
  type SkyWindows,
  type SunTimes,
} from "./astro";
import {
  fetchCurrentWeather,
  fetchForecast,
  fetchHighLowTides,
  fetchHourlyTide,
  fetchMoonTable,
  fetchSunTable,
  fetchVisibility,
  weatherLabel,
  type CurrentWeather,
  type Forecast,
  type ForecastDay,
  type MoonRow,
  type SunRow,
  type TideExtreme,
  type VisibilityReading,
} from "./hko";
import {
  bestViewingWindow,
  clarityFromIcon,
  clarityFromText,
  forecastNightScore,
  scoreStargazing,
  type StargazingScore,
  type ViewingWindow,
} from "./stargazing";
import { findStation, TOMBOLO_STATION, type TideStation } from "./stations";
import {
  buildTideSeries,
  daylightTomboloWindows,
  heightAt,
  nextWindow,
  statusAt,
  tideStats,
  tideTrend,
  tomboloWindows,
  type TidePoint,
  type TideStats,
  type TideTrend,
  type TomboloClass,
  type TomboloWindow,
} from "./tide";
import { addDaysIso, hktInstant, hktParts, isIsoDate, isoDate, parseIsoDate, todayIsoHkt, weekdayTc } from "./time";

export class DashboardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DashboardError";
  }
}

export interface NightOutlook {
  date: string;
  week: string;
  text: string;
  icon: number | null;
  minTemp: number | null;
  maxTemp: number | null;
  psr: string;
  score: number;
  stars: number;
  moon: MoonPhase;
}

export interface DashboardData {
  generatedAt: string;
  nowIso: string;
  nowMinutes: number;
  date: string;
  isToday: boolean;
  station: TideStation;
  sun: {
    sunrise: number;
    sunset: number;
    transit: number;
    dayLength: number;
    sunriseAzimuth: number;
    sunsetAzimuth: number;
    source: "hko" | "computed";
  };
  tomorrow: {
    sunrise: number;
    sunset: number;
    windows: SkyWindows;
    events: SkyEvent[];
  };
  windows: SkyWindows;
  events: SkyEvent[];
  moon: {
    rise: number | null;
    set: number | null;
    transit: number | null;
    tomorrowSet: number | null;
    phase: MoonPhase;
    nextNew: string;
    nextFull: string;
  };
  tide: {
    series: TidePoint[];
    extremes: TideExtreme[];
    stats: TideStats;
  };
  current: { minute: number; height: number; trend: TideTrend } | null;
  tombolo: {
    available: boolean;
    station: TideStation;
    windows: TomboloWindow[];
    daylight: TomboloWindow[];
    status: { kind: TomboloClass; height: number | null };
    nextOpen: TomboloWindow | null;
    referencePoint: number;
  };
  visibility: {
    readings: VisibilityReading[];
    averageKm: number;
    best: VisibilityReading | null;
    observedAt: string | null;
  };
  weather: (CurrentWeather & { label: { tc: string; en: string } }) | null;
  forecast: Forecast | null;
  stargazing: StargazingScore & { bestWindow: ViewingWindow | null };
  nights: NightOutlook[];
}

function pickSunRow(table: Map<string, SunRow> | null, date: string): SunRow | null {
  return table?.get(date) ?? null;
}

function pickMoonRow(table: Map<string, MoonRow> | null, date: string): MoonRow | null {
  return table?.get(date) ?? null;
}

function sunFor(date: string, table: Map<string, SunRow> | null): SunTimes {
  const row = pickSunRow(table, date);
  if (row) return { sunrise: row.sunrise, sunset: row.sunset, transit: row.transit, source: "hko" };
  return computeSunTimes(date);
}

function parseObservedAt(raw: string | null): string | null {
  if (!raw) return null;
  const match = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(raw);
  if (!match) return raw;
  return `${match[4]}:${match[5]}`;
}

function visibilitySummary(readings: VisibilityReading[]): DashboardData["visibility"] {
  if (readings.length === 0) return { readings: [], averageKm: 0, best: null, observedAt: null };
  const sorted = [...readings].sort((a, b) => b.km - a.km);
  const averageKm = readings.reduce((total, reading) => total + reading.km, 0) / readings.length;
  return {
    readings: sorted,
    averageKm: Math.round(averageKm * 10) / 10,
    best: sorted[0],
    observedAt: parseObservedAt(sorted[0].observedAt),
  };
}

function nightOutlook(day: ForecastDay): NightOutlook {
  const noon = hktInstant(day.date, 12 * 60);
  const moon = moonPhase(noon);
  const { score, stars } = forecastNightScore({
    text: day.text,
    icon: day.icon,
    humidity: day.maxRh,
    moonIllumination: moon.illumination,
  });
  return {
    date: day.date,
    week: day.week || weekdayTc(day.date),
    text: day.text,
    icon: day.icon,
    minTemp: day.minTemp,
    maxTemp: day.maxTemp,
    psr: day.psr,
    score,
    stars,
    moon,
  };
}

export async function buildDashboard(options: { date?: string; station?: string; now?: Date } = {}): Promise<DashboardData> {
  const now = options.now ?? new Date();
  const today = todayIsoHkt(now);

  const date = options.date && isIsoDate(options.date) ? options.date : today;
  const { year } = parseIsoDate(date);
  const { minutes: nowMinutes } = hktParts(now);
  const station = findStation(options.station);
  const isToday = date === today;
  const yesterday = addDaysIso(date, -1);
  const tomorrow = addDaysIso(date, 1);

  const [sunTable, moonTable, hourly, extremes, previousHourly, visibility, current, forecast, tomboloHourly] = await Promise.all([
    fetchSunTable(year).catch(() => null),
    fetchMoonTable(year).catch(() => null),
    fetchHourlyTide(station.code, date),
    fetchHighLowTides(station.code, date),
    fetchHourlyTide(station.code, yesterday).catch(() => null),
    fetchVisibility().catch(() => [] as VisibilityReading[]),
    fetchCurrentWeather().catch(() => null),
    fetchForecast().catch(() => null),
    station.code === TOMBOLO_STATION
      ? Promise.resolve(null)
      : fetchHourlyTide(TOMBOLO_STATION, date).catch(() => null),
  ]);

  const tomorrowYear = parseIsoDate(tomorrow).year;
  const nextYearMoon = tomorrowYear === year ? moonTable : await fetchMoonTable(tomorrowYear).catch(() => null);

  const series = buildTideSeries(previousHourly ? previousHourly.heights[23] : null, hourly.heights);
  if (series.length < 12) throw new DashboardError("潮汐數據不足，請稍後再試。");

  const sun = sunFor(date, sunTable);
  const windows = skyWindows(date, sun);
  const events = skyEvents(windows, sun);

  const tomorrowSun = sunFor(tomorrow, sunTable);
  const tomorrowWindows = skyWindows(tomorrow, tomorrowSun);
  const tomorrowEvents = skyEvents(tomorrowWindows, tomorrowSun);

  const moonRow = pickMoonRow(moonTable, date);
  const tomorrowMoonRow = pickMoonRow(nextYearMoon, tomorrow);
  const phase = moonPhase(hktInstant(date, 12 * 60));
  const north = hktInstant(date, 12 * 60);

  const stats = tideStats(series);
  const currentHeight = isToday ? heightAt(series, nowMinutes) : null;

  const tomboloSeries = station.code === TOMBOLO_STATION ? series : tomboloHourly ? buildTideSeries(null, tomboloHourly.heights) : null;
  const referencePoint = isToday ? nowMinutes : 12 * 60;
  const allTomboloWindows = tomboloSeries ? tomboloWindows(tomboloSeries) : [];
  const daylight = tomboloSeries ? daylightTomboloWindows(allTomboloWindows, sun.sunrise, sun.sunset) : [];
  const tomboloStatus = tomboloSeries
    ? statusAt(tomboloSeries, referencePoint)
    : { kind: "submerged" as TomboloClass, height: null };
  // Only daylight windows are useful to someone walking out to the island.
  const tomboloNextOpen = tomboloSeries ? nextWindow(daylight, referencePoint, ["walkable", "shallow"]) : null;

  const vis = visibilitySummary(visibility);
  const skyFromIcon = clarityFromIcon(current?.icon ?? null);
  const skyFromForecast = forecast?.days[0] ? clarityFromText(forecast.days[0].text) : skyFromIcon;
  const sky = Math.round(skyFromIcon * 0.6 + skyFromForecast * 0.4);

  const stargazing = scoreStargazing({
    sky,
    visibilityKm: vis.averageKm || 10,
    humidity: current?.humidity ?? 80,
    moonIllumination: phase.illumination,
  });

  const bestWindow = bestViewingWindow({
    dusk: windows.dusk,
    dawn: windows.dawn,
    moonrise: moonRow?.moonrise ?? null,
    moonsetTomorrow: tomorrowMoonRow?.moonset ?? null,
    illumination: phase.illumination,
  });

  const nights = (forecast?.days ?? []).map(nightOutlook);

  return {
    generatedAt: now.toISOString(),
    nowIso: nowIsoFor(now),
    nowMinutes,
    date,
    isToday,
    station,
    sun: {
      sunrise: sun.sunrise,
      sunset: sun.sunset,
      transit: sun.transit,
      dayLength: sun.sunset - sun.sunrise,
      sunriseAzimuth: solarPosition(hktInstant(date, sun.sunrise)).azimuth,
      sunsetAzimuth: solarPosition(hktInstant(date, sun.sunset)).azimuth,
      source: sun.source,
    },
    tomorrow: {
      sunrise: tomorrowSun.sunrise,
      sunset: tomorrowSun.sunset,
      windows: tomorrowWindows,
      events: tomorrowEvents,
    },
    windows,
    events,
    moon: {
      rise: moonRow?.moonrise ?? null,
      set: moonRow?.moonset ?? null,
      transit: moonRow?.transit ?? null,
      tomorrowSet: tomorrowMoonRow?.moonset ?? null,
      phase,
      nextNew: nextMoonPhase(north, 0).toISOString(),
      nextFull: nextMoonPhase(north, 180).toISOString(),
    },
    tide: { series, extremes, stats },
    current:
      currentHeight == null
        ? null
        : { minute: nowMinutes, height: currentHeight, trend: tideTrend(series, nowMinutes) },
    tombolo: {
      available: tomboloSeries !== null,
      station: findStation(TOMBOLO_STATION),
      windows: allTomboloWindows,
      daylight,
      status: tomboloStatus,
      nextOpen: tomboloNextOpen,
      referencePoint,
    },
    visibility: vis,
    weather: current ? { ...current, label: weatherLabel(current.icon) } : null,
    forecast,
    stargazing: { ...stargazing, bestWindow },
    nights,
  };
}

/** Local "now" in the same shape the UI expects (without the exchange rate). */
function nowIsoFor(now: Date): string {
  const parts = hktParts(now);
  return `${isoDate(parts)}T${String(Math.floor(parts.minutes / 60)).padStart(2, "0")}:${String(parts.minutes % 60).padStart(2, "0")}:00+08:00`;
}
