// 農曆節日倒數卡 — 資料與邏輯
// 日期來源：香港天文台《公曆與農曆日期對照表》純文字版
// https://www.hko.gov.hk/tc/gts/time/conversion1_text.htm
// 核實日期：2026-12-28。覆蓋至 2029-02-27，到期前按天文台新表更新。
// 清明、冬至為節氣，取天文台表節氣日期；送神臘月廿四；除夕臘月最後一日。

export const FESTIVALS = [
  { name: "農曆新年", lunar: "正月初一", date: "2026-02-17" },
  { name: "元宵節", lunar: "正月十五", date: "2026-03-03" },
  { name: "清明節", lunar: "節氣", date: "2026-04-05" },
  { name: "端午節", lunar: "五月初五", date: "2026-06-19" },
  { name: "盂蘭節", lunar: "七月十五", date: "2026-08-27" },
  { name: "中秋節", lunar: "八月十五", date: "2026-09-25" },
  { name: "重陽節", lunar: "九月初九", date: "2026-10-18" },
  { name: "冬至", lunar: "節氣", date: "2026-12-22" },
  { name: "送神", lunar: "臘月廿四", date: "2027-01-31" },
  { name: "除夕", lunar: "臘月廿九", date: "2027-02-05" },
  { name: "農曆新年", lunar: "正月初一", date: "2027-02-06" },
  { name: "元宵節", lunar: "正月十五", date: "2027-02-20" },
  { name: "清明節", lunar: "節氣", date: "2027-04-05" },
  { name: "端午節", lunar: "五月初五", date: "2027-06-09" },
  { name: "盂蘭節", lunar: "七月十五", date: "2027-08-16" },
  { name: "中秋節", lunar: "八月十五", date: "2027-09-15" },
  { name: "重陽節", lunar: "九月初九", date: "2027-10-08" },
  { name: "冬至", lunar: "節氣", date: "2027-12-22" },
  { name: "送神", lunar: "臘月廿四", date: "2028-01-20" },
  { name: "除夕", lunar: "臘月廿九", date: "2028-01-25" },
  { name: "農曆新年", lunar: "正月初一", date: "2028-01-26" },
  { name: "元宵節", lunar: "正月十五", date: "2028-02-09" },
  { name: "清明節", lunar: "節氣", date: "2028-04-04" },
  { name: "端午節", lunar: "五月初五", date: "2028-05-28" },
  { name: "盂蘭節", lunar: "七月十五", date: "2028-09-03" },
  { name: "中秋節", lunar: "八月十五", date: "2028-10-03" },
  { name: "重陽節", lunar: "九月初九", date: "2028-10-26" },
  { name: "冬至", lunar: "節氣", date: "2028-12-21" },
  { name: "送神", lunar: "臘月廿四", date: "2029-02-07" },
  { name: "除夕", lunar: "臘月廿九", date: "2029-02-12" },
  { name: "農曆新年", lunar: "正月初一", date: "2029-02-13" },
  { name: "元宵節", lunar: "正月十五", date: "2029-02-27" },
];

// 拜神清單 app 未整，連結先預留指向主頁；app 上架後改呢度即可。
export const BAISAN_LIST_URL = "https://jackyson.great-site.net/";
export const BAISAN_LIST_READY = false;

const DAY_MS = 86400000;

function parseDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

// today: "YYYY-MM-DD"（香港日期）。回傳下一個節日（含今日），過咗自動跳下一個。
// 資料用完回傳 null，UI 應顯示更新提示，唔好作日期。
export function nextFestival(today, festivals = FESTIVALS) {
  const t = parseDate(today);
  for (const f of festivals) {
    const diff = Math.round((parseDate(f.date) - t) / DAY_MS);
    if (diff >= 0) return { ...f, daysUntil: diff, isToday: diff === 0 };
  }
  return null;
}

export function hongKongToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function countdownLabel(result) {
  if (!result) return "節日資料待更新";
  if (result.isToday) return "就係今日";
  if (result.daysUntil === 1) return "聽日就到";
  return `仲有 ${result.daysUntil} 日`;
}
