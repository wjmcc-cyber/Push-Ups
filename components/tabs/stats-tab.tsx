import { format, parseISO } from "date-fns";
import { getPushupColor } from "@/lib/colors";
import type { DashboardStats } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatsTab({ stats }: { stats: DashboardStats }) {
  const summaryItems = [
    { label: "Total pushups", value: stats.totalPushups },
    { label: "Today", value: stats.todayTotal },
    { label: "This week", value: stats.weeklyTotal },
    { label: "This month", value: stats.monthlyTotal },
    { label: "Average", value: stats.averagePerDay },
    { label: "Current streak", value: stats.currentStreak },
    { label: "Longest streak", value: stats.longestStreak },
    { label: "75+ days", value: stats.daysOver75 },
    { label: "100+ days", value: stats.daysOver100 }
  ];

  const maxWeek = Math.max(...stats.week.map((day) => day.total), 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {summaryItems.map((item) => (
          <Card key={item.label} className="rounded-[24px] p-4">
            <p className="text-sm text-zinc-400">{item.label}</p>
            <p className="mt-3 font-space text-3xl font-bold">{item.value}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-space text-xl font-bold">Best day ever</h2>
          <p className="text-sm text-zinc-400">
            {stats.bestDay ? format(parseISO(stats.bestDay.date), "MMM d, yyyy") : "No data yet"}
          </p>
        </div>
        <p className="font-space text-5xl font-bold">{stats.bestDay?.total ?? 0}</p>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-space text-xl font-bold">This week</h2>
          <p className="text-sm text-zinc-400">Daily breakdown</p>
        </div>
        <div className="flex items-end gap-3">
          {stats.week.map((day) => {
            const tone = getPushupColor(day.total);
            const height = `${Math.max((day.total / maxWeek) * 100, 8)}%`;
            return (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-40 w-full items-end rounded-[24px] bg-white/5 p-2">
                  <div className={cn("w-full rounded-[18px]", tone.bg)} style={{ height }} />
                </div>
                <span className="text-xs text-zinc-500">{format(parseISO(day.date), "EEE")}</span>
                <span className="text-sm font-semibold">{day.total}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-space text-xl font-bold">This month</h2>
          <p className="text-sm text-zinc-400">
            {stats.monthProgress.completedDays} goal days
          </p>
        </div>
        <div className="space-y-3">
          <ProgressLine
            label="Goal days"
            value={stats.monthProgress.completedDays}
            total={stats.monthProgress.daysTracked}
          />
          <ProgressLine
            label="Active days"
            value={stats.monthProgress.activeDays}
            total={stats.monthProgress.daysTracked}
          />
        </div>
      </Card>
    </div>
  );
}

function ProgressLine({
  label,
  value,
  total
}: {
  label: string;
  value: number;
  total: number;
}) {
  const pct = total ? Math.min((value / total) * 100, 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-zinc-400">
        <span>{label}</span>
        <span>
          {value} / {total}
        </span>
      </div>
      <div className="h-3 rounded-full bg-white/6">
        <div className="h-3 rounded-full bg-pink" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
