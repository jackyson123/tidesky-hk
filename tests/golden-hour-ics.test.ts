import { describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs helper without type declarations
import { buildGoldenHourIcs, formatHkDateTime } from "@/lib/golden-hour-ics.mjs";

// Converted from the contributor's node test (JM, 2026-12-30).
describe("golden hour .ics export", () => {
  const ics: string = buildGoldenHourIcs({
    dateISO: "2026-12-30",
    morning: { start: "2026-12-29T23:01:00Z", end: "2026-12-29T23:34:00Z" },
    evening: { start: "2026-12-30T09:15:00Z", end: "2026-12-30T09:48:00Z" },
    now: new Date("2026-12-30T00:00:00Z"),
  });

  it("builds a VCALENDAR with Asia/Hong_Kong VTIMEZONE", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("BEGIN:VTIMEZONE");
    expect(ics).toContain("TZID:Asia/Hong_Kong");
    expect(ics).toContain("TZOFFSETTO:+0800");
  });

  it("converts UTC instants to Hong Kong wall-clock times", () => {
    expect(ics).toContain("DTSTART;TZID=Asia/Hong_Kong:20261230T070100");
    expect(ics).toContain("DTEND;TZID=Asia/Hong_Kong:20261230T073400");
    expect(ics).toContain("DTSTART;TZID=Asia/Hong_Kong:20261230T171500");
    expect(ics).toContain("DTEND;TZID=Asia/Hong_Kong:20261230T174800");
    expect(formatHkDateTime("2026-01-01T16:30:00Z")).toBe("20260102T003000");
  });

  it("has two events with 15-minute alarms and folded lines", () => {
    expect((ics.match(/BEGIN:VEVENT/g) || []).length).toBe(2);
    expect((ics.match(/BEGIN:VALARM/g) || []).length).toBe(2);
    expect(ics).toContain("DTSTAMP:20261230T000000Z");
    for (const line of ics.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it("supports single-window export and rejects empty input", () => {
    const one: string = buildGoldenHourIcs({
      dateISO: "2026-12-30",
      evening: { start: "2026-12-30T09:15:00Z", end: "2026-12-30T09:48:00Z" },
    });
    expect((one.match(/BEGIN:VEVENT/g) || []).length).toBe(1);
    expect(() => buildGoldenHourIcs({ dateISO: "2026-12-30" })).toThrow();
  });
});
