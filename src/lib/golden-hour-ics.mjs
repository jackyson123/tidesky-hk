// Golden-hour .ics export for TideSky HK.
//
// Pure front-end helper: takes the golden-hour windows the dashboard has
// already calculated for a chosen date (morning: sunrise -> sun at +6°,
// evening: sun at +6° -> sunset, per the repo README) and builds an
// iCalendar file with two events in the Asia/Hong_Kong timezone.
// No new data source and no change to the existing sunrise/sunset maths.

const TZID = "Asia/Hong_Kong";

function pad(n) {
  return String(n).padStart(2, "0");
}

// Format an instant as Hong Kong wall-clock time: YYYYMMDDTHHMMSS
export function formatHkDateTime(input) {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid date: " + input);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZID,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type).value;
  return (
    get("year") + get("month") + get("day") +
    "T" + get("hour") + get("minute") + get("second")
  );
}

function formatUtcStamp(date) {
  return (
    date.getUTCFullYear() + pad(date.getUTCMonth() + 1) + pad(date.getUTCDate()) +
    "T" + pad(date.getUTCHours()) + pad(date.getUTCMinutes()) + pad(date.getUTCSeconds()) + "Z"
  );
}

function escapeText(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// Fold long lines to <=75 octets per RFC 5545 (continuation lines start
// with a single space), without splitting a multi-byte character.
function foldLine(line) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const out = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const bytes = encoder.encode(ch).length;
    if (currentBytes + bytes > limit) {
      out.push(current);
      current = " " + ch;
      currentBytes = 1 + bytes;
      limit = 75;
    } else {
      current += ch;
      currentBytes += bytes;
    }
  }
  out.push(current);
  return out.join("\r\n");
}

function eventLines({ uid, stamp, summary, description, start, end }) {
  return [
    "BEGIN:VEVENT",
    "UID:" + uid,
    "DTSTAMP:" + stamp,
    "DTSTART;TZID=" + TZID + ":" + formatHkDateTime(start),
    "DTEND;TZID=" + TZID + ":" + formatHkDateTime(end),
    "SUMMARY:" + escapeText(summary),
    "DESCRIPTION:" + escapeText(description),
    "LOCATION:" + escapeText("香港"),
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + escapeText(summary + "，仲有 15 分鐘"),
    "END:VALARM",
    "END:VEVENT",
  ];
}

// windows: { morning: {start, end}, evening: {start, end} }
// start/end may be Date objects or ISO strings from the existing dashboard
// calculation. Either window may be omitted/null.
export function buildGoldenHourIcs({ dateISO, morning, evening, now = new Date() }) {
  if (!morning && !evening) throw new Error("No golden-hour window to export");
  const stamp = formatUtcStamp(now);
  const day = String(dateISO || "").replace(/-/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TideSky HK//Golden Hour//TC",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:" + escapeText("黃金時間（TideSky HK）"),
    "X-WR-TIMEZONE:" + TZID,
    // Hong Kong has kept UTC+8 with no daylight saving since 1979.
    "BEGIN:VTIMEZONE",
    "TZID:" + TZID,
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0800",
    "TZOFFSETTO:+0800",
    "TZNAME:HKT",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];
  if (morning) {
    lines.push(...eventLines({
      uid: "tidesky-golden-morning-" + day + "@tidesky-hk",
      stamp,
      summary: "🌅 日出黃金時間",
      description: "TideSky HK 計算：日出至太陽升至 +6° 嘅黃金時段，影相、行山、海邊都啱。時間以香港天文台資料同 app 計算為準。",
      start: morning.start,
      end: morning.end,
    }));
  }
  if (evening) {
    lines.push(...eventLines({
      uid: "tidesky-golden-evening-" + day + "@tidesky-hk",
      stamp,
      summary: "🌇 日落黃金時間",
      description: "TideSky HK 計算：太陽降至 +6° 至日落嘅黃金時段，影相、行山、海邊都啱。時間以香港天文台資料同 app 計算為準。",
      start: evening.start,
      end: evening.end,
    }));
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export function downloadGoldenHourIcs(options) {
  const ics = buildGoldenHourIcs(options);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tidesky-golden-hour-" + (options.dateISO || "date") + ".ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
