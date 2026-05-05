"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { Bell, RotateCcw } from "lucide-react";
import { DAILY_GOAL, QUICK_ADDS } from "@/lib/constants";
import { clamp } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { DaySummary } from "@/lib/types";

type PushupsTabProps = {
  today: DaySummary;
  lastEntryAmount: number | null;
  reminderEnabled: boolean;
  reminderTime: string;
  disabled: boolean;
  onAdd: (amount: number) => void;
  onUndo: () => void;
  onUpdateReminder: (enabled: boolean, time: string) => void;
};

export function PushupsTab({
  today,
  lastEntryAmount,
  reminderEnabled,
  reminderTime,
  disabled,
  onAdd,
  onUndo,
  onUpdateReminder
}: PushupsTabProps) {
  const [customAmount, setCustomAmount] = useState("");
  const count = useMotionValue(today.total);
  const [display, setDisplay] = useState(today.total);

  useEffect(() => {
    const controls = animate(count, today.total, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (value) => setDisplay(Math.round(value))
    });

    return () => controls.stop();
  }, [count, today.total]);

  const progress = clamp(today.total / DAILY_GOAL, 0, 1);
  const remaining = Math.max(DAILY_GOAL - today.total, 0);

  return (
    <div className="space-y-4">
      <Card className="bg-[radial-gradient(circle_at_top,rgba(255,79,216,0.18),transparent_46%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01))]">
        <div className="flex flex-col items-center gap-5 py-2">
          <motion.div
            animate={today.completed ? { boxShadow: "0 0 38px rgba(249,51,194,0.38)" } : {}}
            className="relative flex h-60 w-60 items-center justify-center rounded-full border border-white/10 bg-black/40"
          >
            <div
              className="absolute inset-4 rounded-full border border-white/10"
              style={{
                background: `conic-gradient(#ff4fd8 ${progress * 360}deg, rgba(255,255,255,0.08) 0deg)`
              }}
            />
            <div className="absolute inset-7 rounded-full bg-[#09090B]" />
            <div className="relative z-10 text-center">
              <div className="font-space text-6xl font-bold text-white">{display}</div>
              <div className="mt-2 text-sm text-textSoft">Push-ups today</div>
            </div>
          </motion.div>

          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-sm text-zinc-400">
              <span>Daily goal</span>
              <span>
                {today.total} / {DAILY_GOAL}
              </span>
            </div>
            <div className="h-3 rounded-full bg-white/6">
              <div
                className="h-3 rounded-full bg-pink transition-all"
                style={{ width: `${Math.min(progress * 100, 100)}%` }}
              />
            </div>
            <p className="text-sm text-zinc-400">
              {remaining > 0
                ? `${remaining} more push-ups to activate today’s streak.`
                : "Goal complete. Your streak is active."}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-4 gap-3">
        {QUICK_ADDS.map((amount) => (
          <Button
            key={amount}
            disabled={disabled}
            onClick={() => onAdd(amount)}
            className="h-16 rounded-[24px] bg-white/6 text-base hover:bg-white/10"
          >
            +{amount}
          </Button>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex items-end gap-3">
          <label className="flex-1 space-y-2">
            <span className="text-sm text-zinc-400">Custom add</span>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              min="1"
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value.replace(/[^0-9]/g, ""))}
              placeholder="Enter reps"
              className="h-12 w-full rounded-2xl border border-white/8 bg-white/5 px-4 outline-none placeholder:text-zinc-500 focus:border-pink/50 focus:ring-2 focus:ring-pink/20"
            />
          </label>
          <Button
            disabled={disabled || !customAmount || Number(customAmount) <= 0}
            className="h-12 min-w-24 rounded-2xl bg-pink text-black hover:bg-pink/90"
            onClick={() => {
              onAdd(Number(customAmount));
              setCustomAmount("");
            }}
          >
            Add
          </Button>
        </div>

        <Button
          disabled={disabled || !lastEntryAmount}
          onClick={onUndo}
          className="h-12 w-full justify-center gap-2 rounded-2xl"
        >
          <RotateCcw className="h-4 w-4" />
          Undo last add{lastEntryAmount ? ` (${lastEntryAmount})` : ""}
        </Button>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink/12 shadow-glow">
              <Bell className="h-4 w-4 text-pink" />
            </div>
            <div>
              <p className="font-medium">Daily reminder</p>
              <p className="text-sm text-zinc-400">
                In-app reminder, with browser notification support when permission is granted.
              </p>
            </div>
          </div>
          <button
            onClick={() => onUpdateReminder(!reminderEnabled, reminderTime)}
            className={`relative h-8 w-14 rounded-full transition ${
              reminderEnabled ? "bg-pink" : "bg-white/10"
            }`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${
                reminderEnabled ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>

        <label className="block space-y-2">
          <span className="text-sm text-zinc-400">Reminder time</span>
          <input
            type="time"
            value={reminderTime}
            onChange={(event) => onUpdateReminder(reminderEnabled, event.target.value)}
            className="h-12 w-full rounded-2xl border border-white/8 bg-white/5 px-4 outline-none focus:border-pink/50 focus:ring-2 focus:ring-pink/20"
          />
        </label>
      </Card>
    </div>
  );
}
