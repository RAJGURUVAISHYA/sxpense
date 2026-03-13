import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, startOfMonth, endOfMonth } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Currency ────────────────────────────────────────────────────────────────

export function formatCurrency(
  amount: number,
  currency: string = "INR",
  locale: string = "en-IN"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// ─── Dates ───────────────────────────────────────────────────────────────────

export function formatDate(date: string | Date, fmt = "dd MMM yyyy"): string {
  return format(new Date(date), fmt);
}

export function getCurrentMonthRange(): { start: Date; end: Date } {
  const now = new Date();
  return { start: startOfMonth(now), end: endOfMonth(now) };
}

export function getMonthLabel(date: Date = new Date()): string {
  return format(date, "MMMM yyyy");
}

// ─── Initials ─────────────────────────────────────────────────────────────────

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// ─── Colors for avatars ───────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-teal-500",
];

export function getAvatarColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Number Helpers ───────────────────────────────────────────────────────────

export function roundTo2(num: number): number {
  return Math.round(num * 100) / 100;
}

export function isPositive(num: number): boolean {
  return num > 0.005;
}

export function isNegative(num: number): boolean {
  return num < -0.005;
}

// ─── Validation Helpers ───────────────────────────────────────────────────────

export function validateSplitTotal(
  participants: Array<{ owed_amount?: number }>,
  total: number
): boolean {
  const sum = participants.reduce((acc, p) => acc + (p.owed_amount ?? 0), 0);
  return Math.abs(sum - total) < 0.01;
}

export function validatePercentageTotal(
  participants: Array<{ percentage?: number }>
): boolean {
  const sum = participants.reduce((acc, p) => acc + (p.percentage ?? 0), 0);
  return Math.abs(sum - 100) < 0.01;
}
