"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Filter, Trash2, Pencil, Receipt, X } from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
import { getPersonalExpenses, deleteExpense } from "@/lib/appwrite/expenses";
import { formatCurrency, formatDate, getCurrentMonthRange } from "@/lib/utils";
import { getCategoryById, EXPENSE_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";
import type { Expense } from "@/lib/types";

export default function PersonalPage() {
  const { profile } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const currency = profile?.currency ?? "INR";

  const load = useCallback(async () => {
    if (!profile?.user_id) return;
    setIsLoading(true);
    try {
      const { start, end } = getCurrentMonthRange();
      const result = await getPersonalExpenses(profile.user_id, {
        search: search || undefined,
        category: category || undefined,
        startDate: start,
        endDate: end,
        limit: 50,
      });
      setExpenses(result.expenses);
      setTotal(result.expenses.reduce((s, e) => s + e.amount, 0));
    } finally {
      setIsLoading(false);
    }
  }, [profile?.user_id, search, category]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(expense: Expense) {
    if (!confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpense(expense.$id);
      toast.success("Expense deleted");
      load();
    } catch {
      toast.error("Failed to delete expense");
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-semibold text-zinc-900 dark:text-white">
            Personal Expenses
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Private expenses — only visible to you
          </p>
        </div>
        <Link
          href="/personal/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-all"
        >
          <Plus size={15} />
          Add Expense
        </Link>
      </div>

      {/* Summary Card */}
      <div className="rounded-2xl bg-zinc-900 dark:bg-zinc-800 p-5 text-white">
        <p className="text-sm text-zinc-400">This month&apos;s total</p>
        <p className="text-3xl font-semibold font-mono mt-1">
          {isLoading ? "—" : formatCurrency(total, currency)}
        </p>
        <p className="text-xs text-zinc-400 mt-1">{expenses.length} transactions</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expenses..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <div className="relative">
          <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition appearance-none"
          >
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expense List */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
        {isLoading ? (
          <div className="space-y-px">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-36 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                  <div className="h-3 w-24 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                </div>
                <div className="h-4 w-20 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-4">
              <Receipt size={24} className="text-zinc-300" />
            </div>
            <p className="font-medium text-zinc-600 dark:text-zinc-400">No expenses found</p>
            <p className="text-sm text-zinc-400 mt-1 mb-5">
              {search || category ? "Try different filters" : "Add your first personal expense"}
            </p>
            {!search && !category && (
              <Link
                href="/personal/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium"
              >
                <Plus size={14} /> Add expense
              </Link>
            )}
          </div>
        ) : (
          <div>
            {expenses.map((expense, i) => {
              const cat = getCategoryById(expense.category);
              return (
                <div
                  key={expense.$id}
                  className={`flex items-center gap-3 p-4 group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors ${i !== 0 ? "border-t border-zinc-50 dark:border-zinc-800" : ""}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${cat.color}`}>
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                      {expense.title}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {cat.name} · {formatDate(expense.expense_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold font-mono text-zinc-900 dark:text-white">
                      {formatCurrency(expense.amount, currency)}
                    </p>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/personal/${expense.$id}`}
                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        <Pencil size={13} />
                      </Link>
                      <button
                        onClick={() => handleDelete(expense)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      {expenses.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">By category</h3>
          <div className="space-y-3">
            {Object.entries(
              expenses.reduce<Record<string, number>>((acc, e) => {
                acc[e.category] = (acc[e.category] ?? 0) + e.amount;
                return acc;
              }, {})
            )
              .sort(([, a], [, b]) => b - a)
              .map(([catId, amount]) => {
                const cat = getCategoryById(catId);
                const pct = total > 0 ? (amount / total) * 100 : 0;
                return (
                  <div key={catId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{cat.icon}</span>
                        <span className="text-sm text-zinc-700 dark:text-zinc-300">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-zinc-400">{pct.toFixed(0)}%</span>
                        <span className="text-sm font-mono font-medium text-zinc-900 dark:text-white">
                          {formatCurrency(amount, currency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
