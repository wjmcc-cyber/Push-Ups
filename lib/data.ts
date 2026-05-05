import { parseISO } from "date-fns";
import { ensureJamesUser } from "@/lib/account";
import { prisma } from "@/lib/prisma";
import { DAILY_GOAL } from "@/lib/constants";
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  getDateKeyInToronto,
  getMonthRangeToronto,
  getWeekRangeToronto,
  listDateKeys
} from "@/lib/date";
import type { DashboardStats, DaySummary, PushupRecord, PushupDashboardData } from "@/lib/types";

async function requireUser() {
  const user = await ensureJamesUser();
  return { user };
}

function mapRecordsToDays(records: PushupRecord[]): DaySummary[] {
  return records.map((record) => ({
    date: record.dateKey,
    total: record.pushups,
    completed: record.pushups >= DAILY_GOAL
  }));
}

function fillDateRange(records: PushupRecord[], startKey: string, endKey: string) {
  const byDate = new Map(records.map((record) => [record.dateKey, record.pushups]));
  const keys = listDateKeys(parseISO(startKey), parseISO(endKey));
  return keys.map((date) => {
    const total = byDate.get(date) ?? 0;
    return {
      date,
      total,
      completed: total >= DAILY_GOAL
    };
  });
}

function buildStats(allDays: DaySummary[], todayKey: string): DashboardStats {
  const todayTotal = allDays.find((day) => day.date === todayKey)?.total ?? 0;
  const weekRange = getWeekRangeToronto(parseISO(todayKey));
  const monthRange = getMonthRangeToronto(parseISO(todayKey));
  const week = allDays.filter((day) => day.date >= weekRange.startKey && day.date <= weekRange.endKey);
  const month = allDays.filter(
    (day) => day.date >= monthRange.startKey && day.date <= monthRange.endKey
  );
  const activeDays = allDays.filter((day) => day.total > 0);
  const bestDay = [...allDays].sort((a, b) => b.total - a.total)[0] ?? null;

  return {
    totalPushups: allDays.reduce((sum, day) => sum + day.total, 0),
    todayTotal,
    weeklyTotal: week.reduce((sum, day) => sum + day.total, 0),
    monthlyTotal: month.reduce((sum, day) => sum + day.total, 0),
    averagePerDay: activeDays.length
      ? Math.round(activeDays.reduce((sum, day) => sum + day.total, 0) / activeDays.length)
      : 0,
    bestDay,
    currentStreak: calculateCurrentStreak(allDays, todayKey),
    longestStreak: calculateLongestStreak(allDays),
    daysOver75: allDays.filter((day) => day.total >= DAILY_GOAL).length,
    daysOver100: allDays.filter((day) => day.total >= 100).length,
    week,
    monthProgress: {
      completedDays: month.filter((day) => day.total >= DAILY_GOAL).length,
      activeDays: month.filter((day) => day.total > 0).length,
      daysTracked: month.length
    }
  };
}

export async function getDashboardData(activeTab: PushupDashboardData["activeTab"] = "pushups") {
  const {
    user: { id: userId }
  } = await requireUser();
  const todayKey = getDateKeyInToronto();
  const weekRange = getWeekRangeToronto(parseISO(todayKey));
  const monthRange = getMonthRangeToronto(parseISO(todayKey));

  const [allRecords, settings, latestEntry] = await Promise.all([
    prisma.pushupRecord.findMany({
      where: { userId },
      orderBy: { dateKey: "asc" }
    }),
    prisma.appSettings.findUnique({
      where: { userId }
    }),
    prisma.pushupEntry.findFirst({
      where: { userId, dateKey: todayKey },
      orderBy: { createdAt: "desc" }
    })
  ]);

  const records = allRecords as unknown as PushupRecord[];
  const allDays = mapRecordsToDays(records);
  const week = fillDateRange(records, weekRange.startKey, weekRange.endKey);
  const month = fillDateRange(records, monthRange.startKey, monthRange.endKey);
  const today = allDays.find((day) => day.date === todayKey) ?? {
    date: todayKey,
    total: 0,
    completed: false
  };

  return {
    today,
    currentStreak: calculateCurrentStreak(allDays, todayKey),
    longestStreak: calculateLongestStreak(allDays),
    week,
    month,
    stats: buildStats(fillDateRange(records, records[0]?.dateKey ?? todayKey, todayKey), todayKey),
    lastEntryAmount: latestEntry?.dateKey === todayKey ? latestEntry.amount : null,
    reminderTime: settings?.reminderTime ?? "20:00",
    reminderEnabled: settings?.remindersEnabled ?? false,
    activeTab
  } satisfies PushupDashboardData;
}

export async function getCalendarRange(
  view: "week" | "month",
  anchorDateKey: string
): Promise<DaySummary[]> {
  const {
    user: { id: userId }
  } = await requireUser();
  const anchor = parseISO(anchorDateKey);
  const range = view === "week" ? getWeekRangeToronto(anchor) : getMonthRangeToronto(anchor);
  const data = await prisma.pushupRecord.findMany({
    where: {
      userId,
      dateKey: {
        gte: range.startKey,
        lte: range.endKey
      }
    },
    orderBy: { dateKey: "asc" }
  });

  return fillDateRange(data as unknown as PushupRecord[], range.startKey, range.endKey);
}

export async function addPushups(amount: number) {
  const {
    user: { id: userId }
  } = await requireUser();
  const todayKey = getDateKeyInToronto();

  if (amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  await prisma.$transaction(async (tx) => {
    await tx.pushupEntry.create({
      data: {
        userId,
        dateKey: todayKey,
        amount
      }
    });

    const existing = await tx.pushupRecord.findUnique({
      where: {
        userId_dateKey: {
          userId,
          dateKey: todayKey
        }
      }
    });

    if (existing) {
      await tx.pushupRecord.update({
        where: { id: existing.id },
        data: { pushups: existing.pushups + amount }
      });
    } else {
      await tx.pushupRecord.create({
        data: {
          userId,
          dateKey: todayKey,
          pushups: amount
        }
      });
    }
  });
}

export async function undoLastAdd() {
  const {
    user: { id: userId }
  } = await requireUser();
  const todayKey = getDateKeyInToronto();

  await prisma.$transaction(async (tx) => {
    const lastEntry = await tx.pushupEntry.findFirst({
      where: { userId, dateKey: todayKey },
      orderBy: { createdAt: "desc" }
    });

    if (!lastEntry) {
      throw new Error("Nothing to undo");
    }

    const record = await tx.pushupRecord.findUnique({
      where: {
        userId_dateKey: {
          userId,
          dateKey: todayKey
        }
      }
    });

    await tx.pushupEntry.delete({
      where: { id: lastEntry.id }
    });

    if (!record) {
      return;
    }

    const nextTotal = Math.max(record.pushups - lastEntry.amount, 0);

    if (nextTotal === 0) {
      await tx.pushupRecord.delete({
        where: { id: record.id }
      });
      return;
    }

    await tx.pushupRecord.update({
      where: { id: record.id },
      data: { pushups: nextTotal }
    });
  });
}

export async function updateReminderSettings(reminderEnabled: boolean, reminderTime: string) {
  const { user } = await requireUser();

  await prisma.appSettings.upsert({
    where: { userId: user.id },
    update: {
      remindersEnabled: reminderEnabled,
      reminderTime
    },
    create: {
      userId: user.id,
      remindersEnabled: reminderEnabled,
      reminderTime
    }
  });
}
