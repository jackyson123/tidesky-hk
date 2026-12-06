export interface TideStation {
  code: string;
  nameTc: string;
  nameEn: string;
  region: "維多利亞港" | "新界西" | "新界東" | "離島";
  lat: number;
  lon: number;
}

/**
 * Every station below was verified live against the HKO HHOT + HLT endpoints
 * (HTTP 200 with a data row for the requested day). The codes are the ones in
 * the HKO Open Data API documentation, not guesses: KLW is Ko Lau Wan
 * (高流灣), not Kowloon Bay, and WAG is Waglan Island (橫瀾島).
 */
export const TIDE_STATIONS: TideStation[] = [
  { code: "QUB", nameTc: "鰂魚涌", nameEn: "Quarry Bay", region: "維多利亞港", lat: 22.291, lon: 114.213 },
  { code: "TBT", nameTc: "尖鼻咀", nameEn: "Tsim Bei Tsui", region: "新界西", lat: 22.487, lon: 113.998 },
  { code: "LOP", nameTc: "樂安排", nameEn: "Lok On Pai", region: "新界西", lat: 22.371, lon: 113.965 },
  { code: "KCT", nameTc: "葵涌", nameEn: "Kwai Chung", region: "新界西", lat: 22.353, lon: 114.124 },
  { code: "MWC", nameTc: "馬灣", nameEn: "Ma Wan", region: "新界西", lat: 22.352, lon: 114.061 },
  { code: "TAO", nameTc: "大澳", nameEn: "Tai O", region: "新界西", lat: 22.253, lon: 113.855 },
  { code: "CLK", nameTc: "赤鱲角", nameEn: "Chek Lap Kok", region: "新界西", lat: 22.309, lon: 113.922 },
  { code: "TPK", nameTc: "大埔滘", nameEn: "Tai Po Kau", region: "新界東", lat: 22.448, lon: 114.185 },
  { code: "TMW", nameTc: "大廟灣", nameEn: "Tai Miu Wan", region: "新界東", lat: 22.271, lon: 114.291 },
  { code: "KLW", nameTc: "高流灣", nameEn: "Ko Lau Wan", region: "新界東", lat: 22.466, lon: 114.331 },
  { code: "CCH", nameTc: "長洲", nameEn: "Cheung Chau", region: "離島", lat: 22.209, lon: 114.027 },
  { code: "CMW", nameTc: "芝麻灣", nameEn: "Chi Ma Wan", region: "離島", lat: 22.211, lon: 113.996 },
  { code: "SPW", nameTc: "石壁", nameEn: "Shek Pik", region: "離島", lat: 22.221, lon: 113.888 },
  { code: "WAG", nameTc: "橫瀾島", nameEn: "Waglan Island", region: "離島", lat: 22.182, lon: 114.303 },
];

export const DEFAULT_STATION = "QUB";

/** Nearest HKO tide station to Sharp Island (橋咀洲) and its tombolo. */
export const TOMBOLO_STATION = "TMW";

export function findStation(code: string | null | undefined): TideStation {
  return TIDE_STATIONS.find((station) => station.code === code) ?? TIDE_STATIONS[0];
}

export const STATION_REGIONS = ["維多利亞港", "新界西", "新界東", "離島"] as const;
