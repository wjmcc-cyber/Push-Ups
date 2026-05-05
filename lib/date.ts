import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths
} from "date-fns";
import { APP_TIME_ZONE } from "@/lib/constants";
import type { DaySummary } from "@/lib/types";

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

const partsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  weekday: "short",
  month: "short",
  day: "numeric"
});

export function getTorontoDate(now = new Date()) {
  return new Date(now.toLocaleString("en-US", { timeZone: APP_TIME_ZONE }));
}

export function getDateKeyInToronto(now = new Date()) {
  return dateKeyFormatter.format(now);
}

export function getWeekRangeToronto(anchor = getTorontoDate()) {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  const end = endOfWeek(anchor, { weekStartsOn: 1 });
  return {
    start,
    end,
    startKey: format(start, "yyyy-MM-dd"),
    endKey: format(end, "yyyy-MM-dd")
  };
}

export function getMonthRangeToronto(anchor = getTorontoDate()) {
  const start = startOfMonth(anchor);
  const end = endOfMonth(anchor);
  return {
    start,
    end,
    startKey: format(start, "yyyy-MM-dd"),
    endKey: format(end, "yyyy-MM-dd")
  };
}

export function getPreviousMonthRangeToronto(anchor = getTorontoDate()) {
  return getMonthRangeToronto(subMonths(anchor, 1));
}

export function listDateKeys(start: Date, end: Date) {
  const keys: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    keys.push(format(cursor, "yyyy-MM-dd"));
    cursor = addDays(cursor, 1);
  }
  return keys;
}

export function labelTorontoDate(dateKey: string) {
  return partsFormatter.format(parseISO(dateKey));
}

export function calculateCurrentStreak(records: DaySummary[], todayDate: string) {
  const map = new Map(records.map((record) => [record.date, record]));
  let streak = 0;
  let cursor = parseISO(todayDate);

  if (!map.get(todayDate)?.completed) {
    cursor = addDays(cursor, -1);
  }

  while (true) {
    const key = format(cursor, "yyyy-MM-dd");
    const day = map.get(key);
    if (!day?.completed) break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function calculateLongestStreak(records: DaySummary[]) {
  const ordered = [...records].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let current = 0;
  let previousDate: string | null = null;

  for (const record of ordered) {
    if (!record.completed) {
      current = 0;
      previousDate = record.date;
      continue;
    }

    if (!previousDate) {
      current = 1;
    } else {
      const expected = format(addDays(parseISO(previousDate), 1), "yyyy-MM-dd");
      current = record.date === expected ? current + 1 : 1;
    }

    longest = Math.max(longest, current);
    previousDate = record.date;
  }

  return longest;
}
