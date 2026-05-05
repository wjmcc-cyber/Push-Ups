"use client";

import { useEffect, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPushupColor } from "@/lib/colors";
import { getWeekRangeToronto } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { DaySummary } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CalendarTab({
  today,
  days,
  mode,
  anchorDate,
  loading,
  onModeChange,
  onChangeRange
}: {
  today: string;
  days: DaySummary[];
  mode: "week" | "month";
  anchorDate: string;
  loading: boolean;
  onModeChange: (mode: "week" | "month") => void;
  onChangeRange: (mode: "week" | "month", anchorDate: string) => void;
}) {
  const anchor = parseISO(anchorDate);
  const [selectedDate, setSelectedDate] = useState(today);
  const selectedDay = days.find((day) => day.date === selectedDate) ?? days[0];
  const weekTotal = days.reduce((sum, day) => sum + day.total, 0);

  useEffect(() => {
    setSelectedDate(today);
  }, [today, anchorDate, mode]);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div className="flex rounded-2xl border border-white/8 bg-white/5 p-1">
          {(["week", "month"] as const).map((item) => (
            <button
              key={item}
              onClick={() => onModeChange(item)}
              className={cn(
                "flex-1 rounded-2xl px-4 py-2 text-sm font-semibold capitalize text-zinc-400 transition",
                mode === item && "bg-pink/14 text-white shadow-glow"
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              {mode === "week" ? "Weekly total" : "Selected day"}
            </p>
            <p className="mt-1 font-space text-2xl font-bold">
              {mode === "week" ? `${weekTotal} reps` : `${selectedDay?.total ?? 0} reps`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              disabled={loading}
              className="h-11 w-11 rounded-2xl p-0"
              onClick={() =>
                onChangeRange(
                  mode,
                  format(mode === "week" ? addWeeks(anchor, -1) : addMonths(anchor, -1), "yyyy-MM-dd")
                )
              }
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              disabled={loading}
              className="h-11 w-11 rounded-2xl p-0"
              onClick={() =>
                onChangeRange(
                  mode,
                  format(mode === "week" ? addWeeks(anchor, 1) : addMonths(anchor, 1), "yyyy-MM-dd")
                )
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {mode === "month" ? (
        <MonthCalendar today={today} days={days} selectedDate={selectedDate} onSelect={setSelectedDate} />
      ) : (
        <WeekCalendar today={today} days={days} selectedDate={selectedDate} onSelect={setSelectedDate} />
      )}
    </div>
  );
}

function MonthCalendar({
  today,
  days,
  selectedDate,
  onSelect
}: {
  today: string;
  days: DaySummary[];
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  const monthStart = startOfMonth(parseISO(days[0].date));
  const monthEnd = endOfMonth(parseISO(days[days.length - 1].date));
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const byDate = new Map(days.map((day) => [day.date, day]));
  const cells: Array<{ date: string; total: number; inMonth: boolean }> = [];
  let cursor = gridStart;

  while (cursor <= gridEnd) {
    const key = format(cursor, "yyyy-MM-dd");
    cells.push({
      date: key,
      total: byDate.get(key)?.total ?? 0,
      inMonth: isSameMonth(cursor, monthStart)
    });
    cursor = addDays(cursor, 1);
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-space text-xl font-bold">{format(parseISO(days[0].date), "MMMM yyyy")}</h2>
        <p className="text-sm text-zinc-400">Toronto time</p>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.2em] text-zinc-500">
        {["M", "T", "W", "T", "F", "S", "S"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((day) => {
          const tone = getPushupColor(day.total);
          const isToday = day.date === today;
          const isSelected = day.date === selectedDate;

          return (
            <button
              key={day.date}
              onClick={() => onSelect(day.date)}
              className={cn(
                "min-h-16 rounded-[22px] border p-2 text-left transition",
                day.inMonth ? `${tone.bg} ${tone.border}` : "border-white/5 bg-white/[0.03] opacity-45",
                isToday && "ring-1 ring-pink/45",
                isSelected && "shadow-glow"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs",
                  isSelected && "bg-pink text-black"
                )}
              >
                {format(parseISO(day.date), "d")}
              </div>
              <div className={cn("mt-2 text-sm font-semibold", tone.text)}>{day.inMonth ? day.total : ""}</div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function WeekCalendar({
  today,
  days,
  selectedDate,
  onSelect
}: {
  today: string;
  days: DaySummary[];
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const range = getWeekRangeToronto(parseISO(days[0].date));

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">This week</p>
        <p className="mt-1 font-space text-2xl font-bold">
          {format(range.start, "MMM d")} - {format(range.end, "MMM d")}
        </p>
        <p className="mt-1 text-sm text-zinc-400">{total} total push-ups</p>
      </div>

      <div className="space-y-3">
        {days.map((day) => {
          const tone = getPushupColor(day.total);
          const isToday = day.date === today;

          return (
            <button
              key={day.date}
              onClick={() => onSelect(day.date)}
              className={cn(
                "flex w-full items-center justify-between rounded-[24px] border px-4 py-3",
                tone.bg,
                tone.border,
                isToday && "ring-1 ring-pink/45",
                selectedDate === day.date && "shadow-glow"
              )}
            >
              <div>
                <p className="font-medium">{format(parseISO(day.date), "EEEE")}</p>
                <p className="text-sm text-zinc-400">{format(parseISO(day.date), "MMM d")}</p>
              </div>
              <div className="text-right">
                <p className={cn("font-space text-2xl font-bold", tone.text)}>{day.total}</p>
                <p className="text-xs text-zinc-400">{day.completed ? "Goal met" : "In progress"}</p>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
