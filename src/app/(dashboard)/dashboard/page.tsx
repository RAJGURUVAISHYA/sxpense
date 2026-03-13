"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Users,
  TrendingDown,
  TrendingUp,
  Plus,
  ArrowRight,
  Receipt,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
import { getPersonalExpenses } from "@/lib/appwrite/expenses";
import { getUserGroups } from "@/lib/appwrite/groups";
import { formatCurrency, formatDate, getCurrentMonthRange, getMonthLabel } from "@/lib/utils";
import { getCategoryById } from "@/lib/constants";
import type { Expense, Group } from "@/lib/types";

export default function DashboardPage() {
  const { profile } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const currency = profile?.currency ?? "INR";

  useEffect(() => {
    if (!profile?.user_id) return;
    async function load() {
      setIsLoading(true);
      try {
        const { start, end } = getCurrentMonthRange();
        const [expResult, groupResult] = await Promise.all([
          getPersonalExpenses(profile!.user_id, { startDate: start, endDate: end, limit: 8 }),
          getUserGroups(profile!.user_id),
        ]);
        setExpenses(expResult.expenses);
        setGroups(groupResult);
        setMonthlyTotal(expResult.expenses.reduce((s, e) => s + e.amount, 0));
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [profile]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{greeting} 👋</p>
          <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mt-0.5">
            {profile?.name?.split(" ")[0] ?? "there"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/personal/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-all"
          >
            <Plus size={15} />
            Add Expense
          </Link>
          <Link
            href="/groups/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <Users size={15} />
            New Group
          </Link>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center">
              <Wallet size={16} className="text-violet-500" />
            </div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              {getMonthLabel()} Spend
            </p>
          </div>
          {isLoading ? (
            <div className="h-8 w-24 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-semibold font-mono text-zinc-900 dark:text-white">
              {formatCurrency(monthlyTotal, currency)}
            </p>
          )}
          <p className="text-xs text-zinc-400 mt-1">Personal expenses only</p>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950 flex items-center justify-center">
              <TrendingDown size={16} className="text-rose-500" />
            </div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              You Owe
            </p>
          </div>
          <p className="text-2xl font-semibold font-mono text-rose-600 dark:text-rose-400">
            {formatCurrency(0, currency)}
          </p>
          <p className="text-xs text-zinc-400 mt-1">Across all groups</p>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center">
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              To Receive
            </p>
          </div>
          <p className="text-2xl font-semibold font-mono text-emerald-600 dark:text-emerald-400">
            {formatCurrency(0, currency)}
          </p>
          <p className="text-xs text-zinc-400 mt-1">Pending settlements</p>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Recent Expenses */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between p-5 pb-0">
            <h2 className="font-semibold text-zinc-900 dark:text-white">Recent expenses</h2>
            <Link
              href="/personal"
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>

          <div className="p-3">
            {isLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-2">
                    <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-32 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                      <div className="h-3 w-20 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                    </div>
                    <div className="h-4 w-16 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            ) : expenses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-3">
                  <Receipt size={20} className="text-zinc-300" />
                </div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">No expenses yet</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 mb-4">
                  Add your first expense to get started
                </p>
                <Link
                  href="/personal/new"
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Add expense →
                </Link>
              </div>
            ) : (
              <div className="space-y-0.5">
                {expenses.map((expense) => {
                  const cat = getCategoryById(expense.category);
                  return (
                    <Link
                      key={expense.$id}
                      href={`/personal/${expense.$id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors group"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${cat.color}`}>
                        {cat.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {expense.title}
                        </p>
                        <p className="text-xs text-zinc-400">{formatDate(expense.expense_date)}</p>
                      </div>
                      <p className="text-sm font-semibold font-mono text-zinc-900 dark:text-white shrink-0">
                        {formatCurrency(expense.amount, currency)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Groups Sidebar */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between p-5 pb-0">
            <h2 className="font-semibold text-zinc-900 dark:text-white">Your groups</h2>
            <Link
              href="/groups"
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>

          <div className="p-3">
            {isLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-3">
                  <Users size={20} className="text-zinc-300" />
                </div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">No groups yet</p>
                <p className="text-xs text-zinc-400 mt-1 mb-4">Create a group to split expenses</p>
                <Link
                  href="/groups/new"
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Create group →
                </Link>
              </div>
            ) : (
              <div className="space-y-0.5">
                {groups.slice(0, 6).map((group) => (
                  <Link
                    key={group.$id}
                    href={`/groups/${group.$id}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-lg shrink-0">
                      {group.group_type === "trip" ? "✈️" :
                       group.group_type === "roommates" ? "🏘️" :
                       group.group_type === "family" ? "👨‍👩‍👧‍👦" :
                       group.group_type === "couple" ? "💑" : "👥"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {group.name}
                      </p>
                      <p className="text-xs text-zinc-400 capitalize">{group.group_type}</p>
                    </div>
                    <ArrowRight size={13} className="text-zinc-300 group-hover:text-zinc-500 transition-colors shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-4">Quick actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/personal/new", label: "Add personal expense", icon: "💸", color: "bg-violet-50 dark:bg-violet-950 hover:bg-violet-100 dark:hover:bg-violet-900" },
            { href: "/groups/new", label: "Create group", icon: "👥", color: "bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900" },
            { href: "/groups", label: "View groups", icon: "📋", color: "bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 dark:hover:bg-emerald-900" },
            { href: "/reports", label: "View reports", icon: "📊", color: "bg-amber-50 dark:bg-amber-950 hover:bg-amber-100 dark:hover:bg-amber-900" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl text-center transition-all ${action.color}`}
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
