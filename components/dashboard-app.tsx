"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Flame,
  User2
} from "lucide-react";
import { toast } from "sonner";
import {
  addPushupsAction,
  loadCalendarRangeAction,
  undoLastAddAction,
  updateReminderSettingsAction
} from "@/app/actions";
import { BottomNav } from "@/components/bottom-nav";
import { PushupsTab } from "@/components/tabs/pushups-tab";
import { CalendarTab } from "@/components/tabs/calendar-tab";
import { StreakTab } from "@/components/tabs/streak-tab";
import { StatsTab } from "@/components/tabs/stats-tab";
import { Card } from "@/components/ui/card";
import type { AppTab } from "@/lib/constants";
import { DAILY_GOAL } from "@/lib/constants";
import type { DaySummary, PushupDashboardData } from "@/lib/types";

const TAB_META: Record<
  AppTab,
  { label: string; icon: typeof Activity; subtitle: string }
> = {
  pushups: {
    label: "Push Ups",
    icon: Activity,
    subtitle: "Track today’s reps"
  },
  calendar: {
    label: "Calendar",
    icon: CalendarDays,
    subtitle: "Review your training history"
  },
  streak: {
    label: "Streak",
    icon: Flame,
    subtitle: "Protect your current run"
  },
  stats: {
    label: "Stats",
    icon: BarChart3,
    subtitle: "See your bigger picture"
  }
};

export function DashboardApp({
  initialData,
  userEmail
}: {
  initialData: PushupDashboardData;
  userEmail: string;
}) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState<AppTab>(initialData.activeTab);
  const [calendarMode, setCalendarMode] = useState<"week" | "month">("month");
  const [calendarDays, setCalendarDays] = useState<DaySummary[]>(initialData.month);
  const [calendarAnchor, setCalendarAnchor] = useState<string>(initialData.today.date);
  const [isPending, startTransition] = useTransition();

  const meta = TAB_META[activeTab];

  useEffect(() => {
    setData((current) => ({ ...current, activeTab }));
  }, [activeTab]);

  useEffect(() => {
    setCalendarDays(calendarMode === "month" ? data.month : data.week);
    setCalendarAnchor(data.today.date);
  }, [calendarMode, data.month, data.today.date, data.week]);

  const reminderRemaining = Math.max(DAILY_GOAL - data.today.total, 0);
  const reminderBody =
    reminderRemaining > 0
      ? `You need ${reminderRemaining} more push-ups to keep your streak.`
      : "Goal complete. Your streak is active.";

  useEffect(() => {
    if (!data.reminderEnabled) return;

    const timer = window.setInterval(() => {
      const now = new Date();
      const [hour, minute] = data.reminderTime.split(":").map(Number);
      if (now.getHours() !== hour || now.getMinutes() !== minute) return;

      toast(reminderBody);

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Push-Ups", { body: reminderBody });
      }
    }, 60_000);

    return () => window.clearInterval(timer);
  }, [data.reminderEnabled, data.reminderTime, reminderBody]);

  const activeContent = useMemo(() => {
    switch (activeTab) {
      case "calendar":
        return (
          <CalendarTab
            today={data.today.date}
            days={calendarDays}
            mode={calendarMode}
            anchorDate={calendarAnchor}
            onModeChange={(mode) => {
              startTransition(async () => {
                const nextDays = await loadCalendarRangeAction(mode, calendarAnchor);
                setCalendarMode(mode);
                setCalendarDays(nextDays);
              });
            }}
            onChangeRange={(mode, anchorDate) => {
              startTransition(async () => {
                const nextDays = await loadCalendarRangeAction(mode, anchorDate);
                setCalendarMode(mode);
                setCalendarAnchor(anchorDate);
                setCalendarDays(nextDays);
              });
            }}
            loading={isPending}
          />
        );
      case "streak":
        return (
          <StreakTab
            today={data.today}
            currentStreak={data.currentStreak}
            week={data.week}
            longestStreak={data.longestStreak}
          />
        );
      case "stats":
        return <StatsTab stats={data.stats} />;
      case "pushups":
      default:
        return (
          <PushupsTab
            today={data.today}
            lastEntryAmount={data.lastEntryAmount}
            reminderEnabled={data.reminderEnabled}
            reminderTime={data.reminderTime}
            onAdd={(amount) => {
              startTransition(async () => {
                try {
                  pulseHaptics();
                  const next = await addPushupsAction(amount, activeTab);
                  setData(next);
                  toast.success(`Added ${amount} push-ups`);
                } catch (error) {
                  toast.error(getErrorMessage(error));
                }
              });
            }}
            onUndo={() => {
              startTransition(async () => {
                try {
                  const next = await undoLastAddAction(activeTab);
                  setData(next);
                  toast.success("Undo complete");
                } catch (error) {
                  toast.error(getErrorMessage(error));
                }
              });
            }}
            onUpdateReminder={(enabled, time) => {
              startTransition(async () => {
                try {
                  if (enabled && "Notification" in window && Notification.permission === "default") {
                    await Notification.requestPermission();
                  }

                  const next = await updateReminderSettingsAction(enabled, time, activeTab);
                  setData(next);
                  toast.success("Reminder updated");
                } catch (error) {
                  toast.error(getErrorMessage(error));
                }
              });
            }}
            disabled={isPending}
          />
        );
    }
  }, [activeTab, calendarAnchor, calendarDays, calendarMode, data, isPending]);

  return (
    <main className="min-h-screen px-4 py-5 pb-28">
      <div className="mx-auto max-w-md space-y-4">
        <Card className="overflow-hidden bg-[radial-gradient(circle_at_top_right,rgba(255,79,216,0.14),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0))] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-textSoft">Daily Push-Up Tracker</p>
              <h1 className="mt-2 font-space text-3xl font-bold">{meta.label}</h1>
              <p className="mt-1 text-sm text-zinc-400">{meta.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-2">
                <User2 className="h-4 w-4 text-pink" />
                <p className="max-w-[132px] truncate text-xs font-semibold text-zinc-200">
                  {userEmail}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {activeContent}
      </div>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </main>
  );
}

function pulseHaptics() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(16);
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}
