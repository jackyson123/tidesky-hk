import { describe, expect, it } from "vitest";
import {
  computeSunTimes,
  moonPhase,
  nextMoonPhase,
  skyWindows,
  solarCrossings,
  solarPosition,
  solarElevation,
} from "@/lib/astro";
import { hktInstant } from "@/lib/time";

/** HKO SRS reference values (2026). */
const HKO_SRS: Array<[string, string, string]> = [
  ["2026-01-15", "07:05", "18:00"],
  ["2026-03-21", "06:27", "18:35"],
  ["2026-06-21", "05:40", "19:10"],
  ["2026-09-23", "06:12", "18:19"],
  ["2026-12-06", "06:49", "17:39"],
  ["2026-12-31", "07:02", "17:50"],
];

const toMinutes = (clock: string) => {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
};

describe("solar position", () => {
  it("puts the sun south and ~45° up at Hong Kong solar noon in December", () => {
    const noon = solarPosition(hktInstant("2026-12-06", 12 * 60 + 14));
    expect(noon.elevation).toBeGreaterThan(42);
    expect(noon.elevation).toBeLessThan(48);
    expect(noon.azimuth).toBeGreaterThan(165);
    expect(noon.azimuth).toBeLessThan(195);
  });

  it("is below the horizon at midnight", () => {
    expect(solarElevation("2026-12-06", 0)).toBeLessThan(-40);
    expect(solarElevation("2026-12-06", 23 * 60)).toBeLessThan(-40);
  });

  it("rises in the east and sets in the west", () => {
    const sunrise = solarPosition(hktInstant("2026-12-06", 6 * 60 + 49)).azimuth;
    const sunset = solarPosition(hktInstant("2026-12-06", 17 * 60 + 39)).azimuth;
    expect(sunrise).toBeGreaterThan(95);
    expect(sunrise).toBeLessThan(135);
    expect(sunset).toBeGreaterThan(225);
    expect(sunset).toBeLessThan(265);
  });
});

describe("sunrise / sunset", () => {
  it.each(HKO_SRS)("matches the Observatory's SRS times on %s within 3 minutes", (date, rise, set) => {
    const computed = computeSunTimes(date);
    expect(Math.abs(computed.sunrise - toMinutes(rise))).toBeLessThan(3);
    expect(Math.abs(computed.sunset - toMinutes(set))).toBeLessThan(3);
  });

  it("finds one rising and one setting crossing for the horizon", () => {
    const crossings = solarCrossings("2026-12-06", -0.833);
    expect(crossings.rising).toHaveLength(1);
    expect(crossings.setting).toHaveLength(1);
  });
});

describe("golden and blue hour windows", () => {
  it("runs the evening golden hour from +6° down to sunset", () => {
    const sun = computeSunTimes("2026-12-06");
    const windows = skyWindows("2026-12-06", sun);
    const [start, end] = windows.eveningGolden;
    expect(end).toBeCloseTo(sun.sunset, 0);
    expect(start).toBeLessThan(end);
    expect(end - start).toBeGreaterThan(25);
    expect(end - start).toBeLessThan(70);
  });

  it("keeps blue hour after sunset and before civil dusk", () => {
    const sun = computeSunTimes("2026-12-06");
    const windows = skyWindows("2026-12-06", sun);
    expect(windows.eveningBlue[0]).toBeGreaterThan(sun.sunset);
    expect(windows.eveningBlue[1]).toBeGreaterThan(windows.eveningBlue[0]);
    expect(windows.eveningBlue[1]).toBeLessThan(windows.dusk);
  });

  it("mirrors the windows in the morning", () => {
    const sun = computeSunTimes("2026-06-21");
    const windows = skyWindows("2026-06-21", sun);
    expect(windows.morningGolden[0]).toBeCloseTo(sun.sunrise, 0);
    expect(windows.morningGolden[1]).toBeGreaterThan(sun.sunrise);
    expect(windows.morningBlue[1]).toBeLessThan(sun.sunrise);
    expect(windows.dawn).toBeLessThan(windows.civilDawn);
  });
});

describe("moon phase", () => {
  it("is close to full on 2026-01-03", () => {
    const phase = moonPhase(hktInstant("2026-01-03", 12 * 60));
    expect(phase.illumination).toBeGreaterThan(0.9);
    expect(phase.nameEn).toBe("Full Moon");
  });

  it("is close to new on 2026-01-18", () => {
    const phase = moonPhase(hktInstant("2026-01-18", 12 * 60));
    expect(phase.illumination).toBeLessThan(0.1);
  });

  it("never leaves 0–1 and moves through the phases", () => {
    for (let day = 1; day <= 30; day += 1) {
      const phase = moonPhase(hktInstant(`2026-04-${String(day).padStart(2, "0")}`, 12 * 60));
      expect(phase.illumination).toBeGreaterThanOrEqual(0);
      expect(phase.illumination).toBeLessThanOrEqual(1);
      expect(phase.ageDays).toBeGreaterThanOrEqual(0);
      expect(phase.ageDays).toBeLessThan(29.6);
    }
  });

  it("finds the next new and full moon after a given date", () => {
    const from = hktInstant("2026-12-06", 12 * 60);
    const newMoon = nextMoonPhase(from, 0);
    const fullMoon = nextMoonPhase(from, 180);
    expect(newMoon.getTime()).toBeGreaterThan(from.getTime());
    expect(newMoon.getTime() - from.getTime()).toBeLessThan(8 * 86_400_000);
    const fullDays = (fullMoon.getTime() - from.getTime()) / 86_400_000;
    expect(fullDays).toBeGreaterThan(10);
    expect(fullDays).toBeLessThan(25);
    expect(moonPhase(fullMoon).illumination).toBeGreaterThan(0.97);
    expect(moonPhase(newMoon).illumination).toBeLessThan(0.03);
  });
});
