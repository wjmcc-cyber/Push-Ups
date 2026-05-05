import { Check, Flame } from "lucide-react";
import { DAILY_GOAL } from "@/lib/constants";
import type { DaySummary } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { getPushupColor } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function StreakTab({
  today,
  currentStreak,
  longestStreak,
  week
}: {
  today: DaySummary;
  currentStreak: number;
  longestStreak: number;
  week: DaySummary[];
}) {
  const remaining = Math.max(DAILY_GOAL - today.total, 0);
  const progress = Math.min((today.total / DAILY_GOAL) * 100, 100);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden bg-[radial-gradient(circle_at_top,rgba(255,79,216,0.22),transparent_45%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.01))]">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[24px] bg-pink/12 shadow-glow">
              <Flame className="h-6 w-6 text-pink" />
            </div>
            <div>
              <p className="text-sm text-zinc-400">Push-up streak</p>
              <p className="font-space text-4xl font-bold">{currentStreak}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[24px] border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-zinc-400">Today</p>
              <p className="mt-2 font-space text-3xl font-bold">
                {today.total} <span className="text-base text-zinc-500">/ {DAILY_GOAL}</span>
              </p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-zinc-400">Longest streak</p>
              <p className="mt-2 font-space text-3xl font-bold">{longestStreak}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-zinc-400">
              <span>Daily goal progress</span>
              <span>{today.total} / 75</span>
            </div>
            <div className="h-3 rounded-full bg-white/6">
              <div className="h-3 rounded-full bg-pink" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-zinc-300">
              {remaining > 0
                ? `You need ${remaining} more push-ups to keep your streak.`
                : "Goal complete. Your streak is active."}
            </p>
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-space text-xl font-bold">This week</h2>
          <p className="text-sm text-zinc-400">75+ keeps the chain alive</p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {week.map((day) => {
            const tone = getPushupColor(day.total);
            return (
              <div key={day.date} className="flex flex-col items-center gap-2">
                <span className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                  {new Intl.DateTimeFormat("en-CA", {
                    weekday: "narrow"
                  }).format(new Date(day.date))}
                </span>
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full border",
                    day.completed ? "border-pink/30 bg-pink/14 shadow-glow" : `${tone.bg} ${tone.border}`
                  )}
                >
                  {day.completed ? (
                    <Check className="h-5 w-5 text-pink" />
                  ) : (
                    <span className="text-xs text-zinc-300">{day.total}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
