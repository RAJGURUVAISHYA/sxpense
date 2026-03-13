import type { GroupType } from "@/lib/types";

// ─── Expense Categories ────────────────────────────────────────────────────

export const EXPENSE_CATEGORIES = [
  { id: "food", name: "Food & Dining", icon: "🍽️", color: "bg-orange-100 text-orange-700" },
  { id: "groceries", name: "Groceries", icon: "🛒", color: "bg-green-100 text-green-700" },
  { id: "rent", name: "Rent & Housing", icon: "🏠", color: "bg-blue-100 text-blue-700" },
  { id: "utilities", name: "Utilities", icon: "⚡", color: "bg-yellow-100 text-yellow-700" },
  { id: "transport", name: "Transport", icon: "🚌", color: "bg-purple-100 text-purple-700" },
  { id: "entertainment", name: "Entertainment", icon: "🎬", color: "bg-pink-100 text-pink-700" },
  { id: "health", name: "Health & Medical", icon: "💊", color: "bg-red-100 text-red-700" },
  { id: "shopping", name: "Shopping", icon: "🛍️", color: "bg-indigo-100 text-indigo-700" },
  { id: "travel", name: "Travel", icon: "✈️", color: "bg-cyan-100 text-cyan-700" },
  { id: "subscriptions", name: "Subscriptions", icon: "📱", color: "bg-violet-100 text-violet-700" },
  { id: "education", name: "Education", icon: "📚", color: "bg-teal-100 text-teal-700" },
  { id: "other", name: "Other", icon: "📦", color: "bg-gray-100 text-gray-700" },
] as const;

export type CategoryId = (typeof EXPENSE_CATEGORIES)[number]["id"];

export function getCategoryById(id: string) {
  return EXPENSE_CATEGORIES.find((c) => c.id === id) ?? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

// ─── Group Types ──────────────────────────────────────────────────────────────

export const GROUP_TYPES: Array<{
  value: GroupType;
  label: string;
  icon: string;
  description: string;
}> = [
  { value: "roommates", label: "Roommates", icon: "🏘️", description: "Shared household expenses" },
  { value: "trip", label: "Trip", icon: "✈️", description: "Travel group expenses" },
  { value: "couple", label: "Couple", icon: "💑", description: "Shared couple expenses" },
  { value: "family", label: "Family", icon: "👨‍👩‍👧‍👦", description: "Family shared expenses" },
  { value: "friends", label: "Friends", icon: "👥", description: "Friends splitting expenses" },
  { value: "other", label: "Other", icon: "📋", description: "Other group type" },
];

export function getGroupTypeById(type: string) {
  return GROUP_TYPES.find((g) => g.value === type) ?? GROUP_TYPES[GROUP_TYPES.length - 1];
}

// ─── Split Types ──────────────────────────────────────────────────────────────

export const SPLIT_TYPES = [
  {
    value: "equal",
    label: "Split Equally",
    description: "Divide the total equally among everyone",
    icon: "⚖️",
  },
  {
    value: "exact",
    label: "Exact Amounts",
    description: "Specify the exact amount each person owes",
    icon: "🎯",
  },
  {
    value: "percentage",
    label: "By Percentage",
    description: "Assign percentages that add up to 100%",
    icon: "%",
  },
  {
    value: "shares",
    label: "By Shares",
    description: "Assign units/shares to each participant",
    icon: "🔢",
  },
] as const;

// ─── Currency List ─────────────────────────────────────────────────────────

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
] as const;

// ─── Nav Items ────────────────────────────────────────────────────────────────

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/personal", label: "Personal", icon: "Wallet" },
  { href: "/groups", label: "Groups", icon: "Users" },
  { href: "/reports", label: "Reports", icon: "BarChart3" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;
