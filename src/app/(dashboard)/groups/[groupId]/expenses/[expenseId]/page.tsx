"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { getExpenseById, updateExpense, deleteExpenseWithParticipants } from "@/lib/appwrite/expenses";
import { sharedExpenseSchema, type SharedExpenseValues } from "@/lib/validators";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { useAuth } from "@/features/auth/auth-provider";
import type { Expense } from "@/lib/types";

export default function EditSharedExpensePage() {
  const params = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const groupId = params.groupId as string;
  const expenseId = params.expenseId as string;
  const [expense, setExpense] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SharedExpenseValues>({
    resolver: zodResolver(sharedExpenseSchema),
  });

  useEffect(() => {
    async function load() {
      try {
        const e = await getExpenseById(expenseId);
        setExpense(e);
        reset({
          title: e.title,
          amount: e.amount,
          category: e.category,
          paid_by_user_id: e.paid_by_user_id,
          expense_date: new Date(e.expense_date),
          split_type: (e.split_type as SharedExpenseValues["split_type"]) ?? "equal",
          note: e.note ?? "",
          participants: [],
        });
      } catch {
        toast.error("Expense not found");
        router.push(`/groups/${groupId}`);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [expenseId, reset, router, groupId]);

  async function onSubmit(data: SharedExpenseValues) {
    if (!expense || !profile?.user_id) return;
    try {
      await updateExpense(expense.$id, profile.user_id, {
        title: data.title,
        amount: data.amount,
        category: data.category,
        paid_by_user_id: data.paid_by_user_id,
        expense_date: data.expense_date.toISOString(),
        note: data.note ?? null,
        split_type: data.split_type,
      });
      toast.success("Expense updated!");
      router.push(`/groups/${groupId}`);
    } catch {
      toast.error("Failed to update expense");
    }
  }

  async function handleDelete() {
    if (!expense) return;
    if (!confirm("Delete this expense? Participant records will also be removed.")) return;
    try {
      await deleteExpenseWithParticipants(expense.$id);
      toast.success("Expense deleted");
      router.push(`/groups/${groupId}`);
    } catch {
      toast.error("Failed to delete");
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <div className="h-8 w-48 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
        <div className="h-96 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            href={`/groups/${groupId}`}
            className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft size={17} />
          </Link>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-white">
            Edit Expense
          </h1>
        </div>
        <button
          onClick={handleDelete}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Title</label>
            <input
              {...register("title")}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            {errors.title && <p className="mt-1.5 text-xs text-rose-500">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Amount</label>
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Category</label>
            <select
              {...register("category")}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Date</label>
            <Controller
              name="expense_date"
              control={control}
              render={({ field }) => (
                <input
                  type="date"
                  value={field.value ? field.value.toISOString().split("T")[0] : ""}
                  onChange={(e) => field.onChange(new Date(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Note</label>
            <textarea
              {...register("note")}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href={`/groups/${groupId}`}
            className="flex-1 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 text-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="flex-1 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 disabled:opacity-60 transition flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
