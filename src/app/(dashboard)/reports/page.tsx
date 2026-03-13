"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useAuth } from "@/features/auth/auth-provider";
import { getPersonalExpenses } from "@/lib/appwrite/expenses";
import { formatCurrency, getCurrentMonthRange, getMonthLabel } from "@/lib/utils";
import { getCategoryById } from "@/lib/constants";
import type { Expense } from "@/lib/types";

const CHART_COLORS = [
  "#10b981", "#6366f1", "#f59e0b", "#ef4444", "#8b5cf6",
  "#3b82f6", "#ec4899", "#14b8a6", "#f97316", "#84cc16",
];

export default function ReportsPage() {
  const { profile } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const currency = profile?.currency ?? "INR";

  useEffect(() => {
    if (!profile?.user_id) return;
    async function load() {
      setIsLoading(true);
      try {
        const { start, end } = getCurrentMonthRange();
        const result = await getPersonalExpenses(profile!.user_id, {
          startDate: start,
          endDate: end,
          limit: 100,
        });
        setExpenses(result.expenses);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [profile?.user_id]);

  const totalSpend = expenses.reduce((s, e) => s + e.amount, 0);

  // Category breakdown for pie chart
  const categoryData = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    }, {})
  )
    .map(([catId, amount]) => ({
      name: getCategoryById(catId).name,
      icon: getCategoryById(catId).icon,
      value: parseFloat(amount.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);

  // Daily spend for bar chart
  const daysInMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0
  ).getDate();

  const dailyMap = expenses.reduce<Record<number, number>>((acc, e) => {
    const day = new Date(e.expense_date).getDate();
    acc[day] = (acc[day] ?? 0) + e.amount;
    return acc;
  }, {});

  const barData = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    amount: parseFloat((dailyMap[i + 1] ?? 0).toFixed(2)),
  })).filter((d) => d.amount > 0 || d.day <= new Date().getDate());

  const avgDaily = totalSpend / new Date().getDate();
  const topCategory = categoryData[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-zinc-900 dark:text-white">
          Reports
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          {getMonthLabel()} — Personal expenses overview
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Total Spent",
            value: isLoading ? "—" : formatCurrency(totalSpend, currency),
            sub: "This month",
            color: "text-zinc-900 dark:text-white",
          },
          {
            label: "Transactions",
            value: isLoading ? "—" : expenses.length.toString(),
            sub: "Expenses logged",
            color: "text-zinc-900 dark:text-white",
          },
          {
            label: "Daily Average",
            value: isLoading ? "—" : formatCurrency(avgDaily, currency),
            sub: "Per day so far",
            color: "text-zinc-900 dark:text-white",
          },
          {
            label: "Top Category",
            value: isLoading ? "—" : topCategory ? `${topCategory.icon} ${topCategory.name}` : "—",
            sub: topCategory ? formatCurrency(topCategory.value, currency) : "No data",
            color: "text-zinc-900 dark:text-white",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4"
          >
            <p className="text-xs text-zinc-400 mb-1">{stat.label}</p>
            <p className={`text-lg font-semibold truncate ${stat.color}`}>
              {stat.value}
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Daily Spend Bar Chart */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
        <h2 className="font-semibold text-zinc-900 dark:text-white mb-1 text-sm">
          Daily Spending
        </h2>
        <p className="text-xs text-zinc-400 mb-5">Amount spent each day this month</p>

        {isLoading ? (
          <div className="h-48 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
        ) : expenses.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-zinc-400">
            No data for this month
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number) => [formatCurrency(value, currency), "Spent"]}
                labelFormatter={(label) => `Day ${label}`}
              />
              <Bar
                dataKey="amount"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-1 text-sm">
            Category Breakdown
          </h2>
          <p className="text-xs text-zinc-400 mb-4">Where your money goes</p>

          {isLoading ? (
            <div className="h-48 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
          ) : categoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-zinc-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                  formatter={(value: number) => [formatCurrency(value, currency), "Spent"]}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category List */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-1 text-sm">
            By Category
          </h2>
          <p className="text-xs text-zinc-400 mb-4">Sorted by amount</p>

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : categoryData.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-8">No expenses this month</p>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-52">
              {categoryData.map((cat, i) => {
                const pct = totalSpend > 0 ? (cat.value / totalSpend) * 100 : 0;
                return (
                  <div key={cat.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                        />
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate max-w-24">
                          {cat.icon} {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-zinc-400">{pct.toFixed(0)}%</span>
                        <span className="text-xs font-mono font-medium text-zinc-900 dark:text-white">
                          {formatCurrency(cat.value, currency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: CHART_COLORS[i % CHART_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      {!isLoading && expenses.length > 0 && (
        <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 p-5">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-3 text-sm">
            💡 Insights
          </h2>
          <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {topCategory && (
              <p>
                Your biggest spending category is{" "}
                <span className="font-medium text-zinc-900 dark:text-white">
                  {topCategory.icon} {topCategory.name}
                </span>{" "}
                at {formatCurrency(topCategory.value, currency)} (
                {((topCategory.value / totalSpend) * 100).toFixed(0)}% of total).
              </p>
            )}
            <p>
              You&apos;ve spent an average of{" "}
              <span className="font-medium text-zinc-900 dark:text-white">
                {formatCurrency(avgDaily, currency)}
              </span>{" "}
              per day this month.
            </p>
            {expenses.length >= 5 && (
              <p>
                You&apos;ve logged{" "}
                <span className="font-medium text-zinc-900 dark:text-white">
                  {expenses.length} transactions
                </span>{" "}
                this month. Keep it up!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
