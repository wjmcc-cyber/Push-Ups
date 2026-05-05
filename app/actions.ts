"use server";

import { revalidatePath } from "next/cache";
import {
  addPushups,
  getCalendarRange,
  getDashboardData,
  undoLastAdd,
  updateReminderSettings
} from "@/lib/data";
import type { AppTab } from "@/lib/constants";

export async function addPushupsAction(amount: number, activeTab: AppTab) {
  await addPushups(amount);
  revalidatePath("/");
  return getDashboardData(activeTab);
}

export async function undoLastAddAction(activeTab: AppTab) {
  await undoLastAdd();
  revalidatePath("/");
  return getDashboardData(activeTab);
}

export async function loadCalendarRangeAction(view: "week" | "month", anchorDateKey: string) {
  return getCalendarRange(view, anchorDateKey);
}

export async function updateReminderSettingsAction(
  reminderEnabled: boolean,
  reminderTime: string,
  activeTab: AppTab
) {
  await updateReminderSettings(reminderEnabled, reminderTime);
  revalidatePath("/");
  return getDashboardData(activeTab);
}
