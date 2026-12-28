/** Type declarations for festival-countdown.mjs (plain JS module). */
export interface Festival {
  name: string;
  lunar: string;
  date: string;
}

export interface NextFestival extends Festival {
  daysUntil: number;
  isToday: boolean;
}

export const FESTIVALS: Festival[];
export const BAISAN_LIST_URL: string;
export const BAISAN_LIST_READY: boolean;

export function nextFestival(today: string, festivals?: Festival[]): NextFestival | null;
export function hongKongToday(now?: Date): string;
export function countdownLabel(result: NextFestival | null): string;
