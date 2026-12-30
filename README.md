# TideSky HK · 香港天象・潮汐實況通

A twilight-glass dashboard for Hong Kong's sky and sea, built entirely on the
Hong Kong Observatory's open data: golden hour and blue hour countdowns, sunrise
and sunset, moonrise and moonset with the live moon phase, a 24-hour tide curve
for every HKO tide station, harbour visibility, a stargazing score, and a
tombolo (連島沙洲) safety reference for Sharp Island.

香港天文台開放數據驅動的天象與潮汐實況儀表板：黃金時段／藍調時段倒數、日出日落、
月出月落與實時月相、全港 14 個天文台潮汐站的 24 小時潮汐曲線、維港能見度、觀星指數，
以及橋咀洲連島沙洲的安全參考。

- **Live:** https://tidesky-hk.vercel.app
- **Source:** https://github.com/jackyson123/tidesky-hk

![TideSky HK desktop](docs/screenshot-desktop.jpg)

## Features / 功能

| English | 中文 |
| --- | --- |
| Solar arc over a Victoria Harbour twilight backdrop, with the sun placed at its current position and a live countdown to the next golden hour | 維港黃昏背景上的太陽弧線，太陽按實時位置移動，並倒數下次黃金時段 |
| Sunrise / sunset with azimuth, day length, and calculated golden hour and blue hour windows | 日出日落、方位角、日照長度，以及計算出的黃金時段與藍調時段 |
| Moonrise, moonset, illuminated fraction and phase name, next new and full moon | 月出月落、月相與被照亮百分比、下次新月與滿月 |
| Interactive 24-hour tide curve (Recharts) with high/low tide markers, a "now" line, station selector and date picker (past and future dates) | 可互動的 24 小時潮汐曲線（Recharts），高低潮標記、「現在」線、測站選擇與日期選擇（過去及未來） |
| Metres ⇄ feet toggle | 米 ⇄ 呎 切換 |
| Harbour visibility from HKO's 10-minute mean visibility (LTMV) across Central, Chek Lap Kok, Sai Wan Ho and Waglan Island | 中環、赤鱲角、西灣河、橫瀾島的十分鐘平均能見度 |
| Stargazing score from the 9-day forecast, current weather, visibility and moon phase, with a suggested moon-free window | 以九天預報、實時天氣、能見度及月相計算的觀星指數，附建議無月時段 |
| Golden-hour calendar export — pick a date and download an .ics with the morning (sunrise → +6°) and evening (+6° → sunset) golden windows in Asia/Hong_Kong time, each with a 15-minute reminder | 黃金時間加入日曆——揀日期下載 .ics，含早上（日出至 +6°）同黃昏（+6° 至日落）黃金時段，香港時間，各附 15 分鐘前提醒 |
| Lunar festival countdown — next festival （送神、除夕、農曆新年、元宵、清明、端午、盂蘭、中秋、重陽、冬至） with its lunar date, Gregorian date and days remaining; dates embedded from HKO's Gregorian–Lunar conversion tables (verified 2026-12-28, covering to 2029-02-27) | 農曆節日倒數——下一個節日（送神、除夕、農曆新年、元宵、清明、端午、盂蘭、中秋、重陽、冬至）的農曆月日、公曆日期與距離日數；日期按香港天文台《公曆與農曆日期對照表》內置（2026-12-28 核實，覆蓋至 2029-02-27） |
| 9-night stargazing outlook | 未來九晚觀星展望 |
| Sharp Island tombolo reference: walkable / shallow / submerged windows across the day | 橋咀洲連島沙洲參考：全日可通行／淺水／淹沒時段 |
| Responsive at 1440×900, 980×1400 (mobile Chrome desktop mode) and 390×844, zero horizontal overflow | 1440×900、980×1400（手機 Chrome 電腦版）及 390×844 三個視口，零橫向溢出 |

## Data sources / 資料來源

All figures come from the Hong Kong Observatory Open Data API
([documentation](https://data.weather.gov.hk/weatherAPI/doc/HKO_Open_Data_API_Documentation.pdf)).

| Dataset | Endpoint | Used for |
| --- | --- | --- |
| SRS | `opendata.php?dataType=SRS&year=YYYY` | Sunrise, sun transit, sunset |
| MRS | `opendata.php?dataType=MRS&year=YYYY` | Moonrise, moon transit, moonset |
| HHOT | `opendata.php?dataType=HHOT&station=CODE&year=&month=&day=` | Hourly tide heights (01:00–24:00) |
| HLT | `opendata.php?dataType=HLT&station=CODE&year=&month=&day=` | High / low tide times and heights |
| LTMV | `opendata.php?dataType=LTMV&lang=tc` | 10-minute mean visibility |
| rhrread | `weather.php?dataType=rhrread&lang=tc` | Current temperature, humidity, weather icon |
| fnd | `weather.php?dataType=fnd&lang=tc` | 9-day forecast, humidity, PSR |

The lunar festival countdown does not call an API: its dates are embedded in
`src/lib/festival-countdown.mjs` (reference copy `src/lib/festivals.json`),
taken from HKO's Gregorian–Lunar calendar conversion tables
([純文字版 T2026c / T2027c / T2028c / T2029c](https://www.hko.gov.hk/tc/gts/time/conversion1_text.htm),
verified 2026-12-28, covering to 2029-02-27). Lunar festivals are converted by
lunar month/day; 清明 and 冬至 use the solar-term dates in the tables; 送神 is
臘月廿四 and 除夕 is the last day of 臘月 （廿九 or 三十）. Note 2028 has a leap
fifth month （閏五月， from 2028-06-23), so 端午 is the regular 五月初五
(2028-05-28). When the table runs out the card shows 「節日資料待更新」 instead
of inventing dates. The 「拜神清單」 link is a placeholder pointing at
https://jackyson.great-site.net/ until that app exists.

### Verified tide stations / 已驗證潮汐站

Every station below returned valid `HHOT` **and** `HLT` data for a live test day
before it was added to the UI:

`QUB` 鰂魚涌 Quarry Bay · `TBT` 尖鼻咀 Tsim Bei Tsui · `LOP` 樂安排 Lok On Pai ·
`KCT` 葵涌 Kwai Chung · `MWC` 馬灣 Ma Wan · `TAO` 大澳 Tai O · `CLK` 赤鱲角 Chek Lap Kok ·
`TPK` 大埔滘 Tai Po Kau · `TMW` 大廟灣 Tai Miu Wan · `KLW` 高流灣 Ko Lau Wan ·
`CCH` 長洲 Cheung Chau · `CMW` 芝麻灣 Chi Ma Wan · `SPW` 石壁 Shek Pik ·
`WAG` 橫瀾島 Waglan Island.

`LFS` (流浮山), `WGL` and `SKG` are **not** part of the tide dataset — `KLW` is Ko Lau
Wan, not Kowloon Bay, and Waglan Island's code is `WAG`, not `WGL`. The app only
lists the 14 codes that actually return data.

## How the numbers are made / 計算方法

- **Sun position** — NOAA solar position algorithm (Meeus low-precision terms).
  Sunrise/sunset use the standard −0.833° horizon and agree with HKO's SRS times
  within three minutes (covered by unit tests).
- **Golden hour** — the sun between +6° and the horizon: morning from sunrise to
  the +6° crossing, evening from the +6° crossing to sunset.
- **Blue hour** — the sun between −4° and −6° (after sunset / before sunrise).
- **Moon phase** — lunar and solar ecliptic longitudes from Meeus, chapter 47; the
  illuminated fraction is `(1 − cos(elongation)) / 2`. Next new/full moon is found
  by bisecting the elongation curve.
- **Stargazing score** — 45 % sky (forecast wording + weather icon), 20 %
  transparency (visibility), 12 % humidity, 23 % moonlight. The four bars in the
  card are exactly these four inputs; no light-pollution or "seeing" figure is
  invented.
- **Tombolo reference** — Sharp Island's sand bar, referenced to the nearest HKO
  tide station **Tai Miu Wan (TMW)**. Reference thresholds above chart datum:
  `< 1.0 m` walkable, `1.0–1.4 m` shallow (cross with care), `≥ 1.4 m` submerged.
  These are **reference only**, not an official safety guide; wind, waves and
  swell change the real crossing.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Recharts · Lucide icons · Vitest ·
Playwright.

Server routes proxy HKO (the Open Data API has no CORS headers) and cache
responses for 5–15 minutes:

- `GET /api/dashboard?date=YYYY-MM-DD&station=QUB` — the whole dashboard payload.
- `/` — server-rendered dashboard, `force-dynamic`, refreshed in the browser every
  10 minutes while the tab is visible.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
```

### Quality gates

```bash
npm run lint
npx tsc --noEmit
npm test             # Vitest — astronomy, tide parsing, tombolo, stargazing, lunar festivals
npm run test:e2e     # Playwright — 1440×900, 980×1400, 390×844
npm audit
```

The Playwright suite asserts zero console errors, zero page errors and zero
horizontal overflow at each viewport, exercises the station selector, the date
picker and the metre/feet toggle.

## Deployment

`vercel.json` pins the function region to `hkg1` so API routes run in Hong Kong:

```json
{ "regions": ["hkg1"], "functions": { "src/app/api/**/route.ts": { "regions": ["hkg1"] } } }
```

## Notes and limits / 注意

- Not an official HKO product. Tide heights are above chart datum and are
  astronomical predictions, not surge-adjusted water levels.
- HKO publishes SRS/MRS per calendar year. If a year is not yet published the app
  falls back to its own solar calculation and labels it as such.
- Icons come from [Lucide](https://lucide.dev) (ISC licence) through `lucide-react`, wrapped
  in `src/components/icons.tsx` so every glyph shares one stroke weight.

## Licence

MIT © 2026 Jacky
