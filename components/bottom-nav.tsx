"use client";

import { Activity, BarChart3, CalendarDays, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppTab } from "@/lib/constants";

const ITEMS: Array<{ key: AppTab; label: string; icon: typeof Activity }> = [
  { key: "pushups", label: "Push Ups", icon: Activity },
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "streak", label: "Streak", icon: Flame },
  { key: "stats", label: "Stats", icon: BarChart3 }
];

export function BottomNav({
  activeTab,
  onChange
}: {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div className="flex w-full max-w-md items-center justify-between rounded-[28px] border border-white/8 bg-panelAlt/95 p-2 shadow-soft backdrop-blur">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.key === activeTab;

          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-3xl px-2 py-2 text-[11px] font-semibold text-zinc-500 transition",
                active && "bg-pink/12 text-white shadow-glow"
              )}
            >
              <Icon className={cn("h-4 w-4", active && "text-pink")} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
