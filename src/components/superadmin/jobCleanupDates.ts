export type Cleanup =
  | { mode: 'selected'; ids: string[] }
  | { mode: 'range'; start: string; end: string }
  | { mode: 'older'; before: string };

export function getWeekRange(value: string): [Date, Date] | null {
  const match = /^(\d{4})-W(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return null;
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const start = new Date(
    jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 86400000 + (week - 1) * 7 * 86400000
  );
  return [start, new Date(start.getTime() + 7 * 86400000)];
}

export function getMonthRange(value: string): [Date, Date] {
  const [year, month] = value.split('-').map(Number);
  return [new Date(Date.UTC(year, month - 1, 1)), new Date(Date.UTC(year, month, 1))];
}
