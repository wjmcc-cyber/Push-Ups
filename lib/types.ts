import type { AppTab } from "@/lib/constants";

export type PushupRecord = {
  id: string;
  userId: string;
  dateKey: string;
  pushups: number;
  createdAt: string;
  updatedAt: string;
};

export type PushupEntry = {
  id: string;
  userId: string;
  dateKey: string;
  amount: number;
  createdAt: string;
};

export type DaySummary = {
  date: string;
  total: number;
  completed: boolean;
};

export type DashboardStats = {
  totalPushups: number;
  todayTotal: number;
  weeklyTotal: number;
  monthlyTotal: number;
  averagePerDay: number;
  bestDay: DaySummary | null;
  currentStreak: number;
  longestStreak: number;
  daysOver75: number;
  daysOver100: number;
  week: DaySummary[];
  monthProgress: {
    completedDays: number;
    activeDays: number;
    daysTracked: number;
  };
};

export type PushupDashboardData = {
  today: DaySummary;
  currentStreak: number;
  longestStreak: number;
  week: DaySummary[];
  month: DaySummary[];
  stats: DashboardStats;
  lastEntryAmount: number | null;
  reminderTime: string;
  reminderEnabled: boolean;
  activeTab: AppTab;
};
