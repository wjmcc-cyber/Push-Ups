export const APP_TIME_ZONE = "America/Toronto";
export const DAILY_GOAL = 75;
export const QUICK_ADDS = [5, 10, 15, 20];
export const TABS = ["pushups", "calendar", "streak", "stats"] as const;

export type AppTab = (typeof TABS)[number];
