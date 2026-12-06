/**
 * HKO Open Data access + parsers.
 *
 * Endpoints (all live-verified, JSON):
 *  - SRS  sunrise / sun transit / sunset for a year
 *  - MRS  moonrise / moon transit / moonset for a year
 *  - HHOT hourly heights of astronomical tides for a station + day
 *  - HLT  times and heights of high / low tides for a station + day
 *  - LTMV latest 10-minute mean visibility
 *  - rhrread current weather report
 *  - fnd  9-day forecast
 */
import { parseClock, parseIsoDate } from "./time";

const OPEN_DATA = "https://data.weather.gov.hk/weatherAPI/opendata/opendata.php";
const WEATHER_API = "https://data.weather.gov.hk/weatherAPI/opendata/weather.php";

export const HKO_REVALIDATE_SECONDS = 600;

export class HkoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HkoError";
  }
}

async function getJson(url: string, revalidate = HKO_REVALIDATE_SECONDS): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(12_000),
        next: { revalidate },
      });
      if (!response.ok) throw new HkoError(`HKO responded ${response.status}`);
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new HkoError("HKO returned a non-JSON payload");
      }
    } catch (error) {
      lastError = error;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 350));
    }
  }
  throw lastError instanceof HkoError ? lastError : new HkoError("Could not reach the Hong Kong Observatory open data API");
}

const num = (value: unknown): number => {
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};

const str = (value: unknown): string => String(value ?? "").trim();

/* ------------------------------------------------------------------ sun/moon */

export interface SunRow {
  sunrise: number;
  transit: number;
  sunset: number;
}

export interface MoonRow {
  moonrise: number | null;
  transit: number | null;
  moonset: number | null;
}

function parseRiseSetTable(payload: unknown): Map<string, { rise: number | null; transit: number | null; set: number | null }> {
  const table = new Map<string, { rise: number | null; transit: number | null; set: number | null }>();
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed SRS/MRS payload");
  const rows = (payload as { data?: unknown }).data;
  if (!Array.isArray(rows)) throw new HkoError("SRS/MRS payload has no data rows");
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const date = str(row[0]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    table.set(date, { rise: parseClock(str(row[1])), transit: parseClock(str(row[2])), set: parseClock(str(row[3])) });
  }
  return table;
}

export function parseSunTable(payload: unknown): Map<string, SunRow> {
  const table = new Map<string, SunRow>();
  for (const [date, row] of parseRiseSetTable(payload)) {
    if (row.rise == null || row.set == null) continue;
    table.set(date, { sunrise: row.rise, transit: row.transit ?? (row.rise + row.set) / 2, sunset: row.set });
  }
  return table;
}

export function parseMoonTable(payload: unknown): Map<string, MoonRow> {
  const table = new Map<string, MoonRow>();
  for (const [date, row] of parseRiseSetTable(payload)) {
    table.set(date, { moonrise: row.rise, transit: row.transit, moonset: row.set });
  }
  return table;
}

export async function fetchSunTable(year: number): Promise<Map<string, SunRow>> {
  return parseSunTable(await getJson(`${OPEN_DATA}?dataType=SRS&year=${year}&rformat=json`));
}

export async function fetchMoonTable(year: number): Promise<Map<string, MoonRow>> {
  return parseMoonTable(await getJson(`${OPEN_DATA}?dataType=MRS&year=${year}&rformat=json`));
}

/* ----------------------------------------------------------------------- tide */

export interface HourlyTide {
  month: number;
  day: number;
  /** 24 heights, hours 01:00 → 24:00 (HKO convention). */
  heights: number[];
}

export function parseHourlyTide(payload: unknown): HourlyTide {
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed HHOT payload");
  const rows = (payload as { data?: unknown }).data;
  if (!Array.isArray(rows) || rows.length === 0) throw new HkoError("HHOT payload has no data rows");
  const row = rows[0];
  if (!Array.isArray(row) || row.length < 26) throw new HkoError("HHOT row is incomplete");
  const heights = row.slice(2, 26).map(num);
  if (heights.some((height) => !Number.isFinite(height))) throw new HkoError("HHOT row contains a non-numeric height");
  return { month: num(row[0]), day: num(row[1]), heights };
}

export interface TideExtreme {
  minutes: number;
  height: number;
  kind: "high" | "low";
}

export function parseHighLowTides(payload: unknown): TideExtreme[] {
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed HLT payload");
  const rows = (payload as { data?: unknown }).data;
  if (!Array.isArray(rows) || rows.length === 0) throw new HkoError("HLT payload has no data rows");
  const row = rows[0];
  if (!Array.isArray(row) || row.length < 4) throw new HkoError("HLT row is incomplete");

  const extremes: TideExtreme[] = [];
  for (let index = 2; index + 1 < row.length; index += 2) {
    const minutes = parseClock(str(row[index]));
    const height = num(row[index + 1]);
    if (minutes == null || !Number.isFinite(height)) continue;
    extremes.push({ minutes, height, kind: "low" });
  }
  if (extremes.length === 0) throw new HkoError("HLT row has no usable tide extremes");

  // HKO lists the day's extremes in time order and they always alternate. Which
  // kind comes first varies by day, so the first two heights decide it.
  const sorted = [...extremes].sort((a, b) => a.minutes - b.minutes);
  const labelled: TideExtreme[] = [];
  sorted.forEach((extreme, index) => {
    if (index === 0) {
      const next = sorted[1];
      const kind: "high" | "low" = next ? (extreme.height < next.height ? "low" : "high") : "high";
      labelled.push({ ...extreme, kind });
      return;
    }
    labelled.push({ ...extreme, kind: labelled[index - 1].kind === "high" ? "low" : "high" });
  });
  return labelled;
}

export async function fetchHourlyTide(station: string, iso: string): Promise<HourlyTide> {
  const { year, month, day } = parseIsoDate(iso);
  return parseHourlyTide(
    await getJson(`${OPEN_DATA}?dataType=HHOT&station=${station}&year=${year}&month=${month}&day=${day}&rformat=json`),
  );
}

export async function fetchHighLowTides(station: string, iso: string): Promise<TideExtreme[]> {
  const { year, month, day } = parseIsoDate(iso);
  return parseHighLowTides(
    await getJson(`${OPEN_DATA}?dataType=HLT&station=${station}&year=${year}&month=${month}&day=${day}&rformat=json`),
  );
}

/* ----------------------------------------------------------------- visibility */

export interface VisibilityReading {
  station: string;
  km: number;
  observedAt: string;
}

export function parseVisibility(payload: unknown): VisibilityReading[] {
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed LTMV payload");
  const rows = (payload as { data?: unknown }).data;
  if (!Array.isArray(rows)) throw new HkoError("LTMV payload has no data rows");
  const readings: VisibilityReading[] = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const station = str(row[1]);
    const raw = str(row[2]);
    let km = Number.parseFloat(raw);
    if (!Number.isFinite(km)) {
      if (raw.includes("少於")) km = 0.5;
      else if (raw.includes("以上")) km = Number.parseFloat(raw) || 50;
      else continue;
    }
    readings.push({ observedAt: str(row[0]), station, km });
  }
  if (readings.length === 0) throw new HkoError("LTMV payload has no usable readings");
  return readings;
}

export async function fetchVisibility(): Promise<VisibilityReading[]> {
  return parseVisibility(await getJson(`${OPEN_DATA}?dataType=LTMV&lang=tc&rformat=json`));
}

/* -------------------------------------------------------------------- weather */

export interface CurrentWeather {
  temperature: number | null;
  humidity: number | null;
  icon: number | null;
  updateTime: string | null;
  rainfallMm: number | null;
}

export function parseCurrentWeather(payload: unknown): CurrentWeather {
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed current weather payload");
  const body = payload as {
    temperature?: { data?: Array<{ place?: string; value?: number }> };
    humidity?: { data?: Array<{ place?: string; value?: number }> };
    icon?: number[];
    updateTime?: string;
    rainfall?: { data?: Array<{ place?: string; max?: number }> };
  };
  const temperature =
    body.temperature?.data?.find((entry) => entry.place === "香港天文台")?.value ??
    body.temperature?.data?.[0]?.value ??
    null;
  const humidity = body.humidity?.data?.[0]?.value ?? null;
  const icon = Array.isArray(body.icon) && body.icon.length > 0 ? body.icon[0] : null;
  const rainfallMm = body.rainfall?.data?.[0]?.max ?? null;
  return {
    temperature: typeof temperature === "number" ? temperature : null,
    humidity: typeof humidity === "number" ? humidity : null,
    icon,
    updateTime: body.updateTime ?? null,
    rainfallMm: typeof rainfallMm === "number" ? rainfallMm : null,
  };
}

export async function fetchCurrentWeather(): Promise<CurrentWeather> {
  return parseCurrentWeather(await getJson(`${WEATHER_API}?dataType=rhrread&lang=tc`, 300));
}

export interface ForecastDay {
  date: string;
  week: string;
  text: string;
  maxTemp: number | null;
  minTemp: number | null;
  maxRh: number | null;
  minRh: number | null;
  icon: number | null;
  psr: string;
}

export interface Forecast {
  updateTime: string | null;
  generalSituation: string;
  days: ForecastDay[];
}

export function parseForecast(payload: unknown): Forecast {
  if (!payload || typeof payload !== "object") throw new HkoError("Malformed forecast payload");
  const body = payload as {
    updateTime?: string;
    generalSituation?: string;
    weatherForecast?: Array<Record<string, unknown>>;
  };
  const rows = body.weatherForecast;
  if (!Array.isArray(rows) || rows.length === 0) throw new HkoError("Forecast payload has no days");

  const days = rows.map((row) => {
    const rawDate = str(row.forecastDate);
    const date = rawDate.length === 8 ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}` : rawDate;
    const maxTemp = num((row.forecastMaxtemp as { value?: unknown } | undefined)?.value);
    const minTemp = num((row.forecastMintemp as { value?: unknown } | undefined)?.value);
    const maxRh = num((row.forecastMaxrh as { value?: unknown } | undefined)?.value);
    const minRh = num((row.forecastMinrh as { value?: unknown } | undefined)?.value);
    const icon = num(row.ForecastIcon);
    return {
      date,
      week: str(row.week),
      text: str(row.forecastWeather),
      maxTemp: Number.isFinite(maxTemp) ? maxTemp : null,
      minTemp: Number.isFinite(minTemp) ? minTemp : null,
      maxRh: Number.isFinite(maxRh) ? maxRh : null,
      minRh: Number.isFinite(minRh) ? minRh : null,
      icon: Number.isFinite(icon) ? icon : null,
      psr: str(row.PSR),
    };
  });

  return { updateTime: body.updateTime ?? null, generalSituation: str(body.generalSituation), days };
}

export async function fetchForecast(): Promise<Forecast> {
  return parseForecast(await getJson(`${WEATHER_API}?dataType=fnd&lang=tc`, 900));
}

/* ------------------------------------------------------------------ icon text */

export type WeatherKind = "clear" | "cloud" | "rain" | "storm" | "mist";

/** Coarse label for the HKO icon codes used by rhrread and fnd. */
export function weatherKind(icon: number | null): WeatherKind {
  if (icon == null) return "cloud";
  if (icon === 50 || icon === 51) return "clear";
  if (icon >= 70 && icon <= 79) return "mist";
  if (icon === 65 || icon >= 85) return "storm";
  if (icon >= 60 && icon <= 64) return "rain";
  if (icon >= 80 && icon <= 84) return "rain";
  return "cloud";
}

export function weatherLabel(icon: number | null): { tc: string; en: string } {
  switch (weatherKind(icon)) {
    case "clear":
      return { tc: "天晴", en: "Clear" };
    case "rain":
      return { tc: "有雨", en: "Rain" };
    case "storm":
      return { tc: "雷雨", en: "Thunderstorm" };
    case "mist":
      return { tc: "有霧或煙霞", en: "Mist / haze" };
    default:
      return { tc: "多雲", en: "Cloudy" };
  }
}
