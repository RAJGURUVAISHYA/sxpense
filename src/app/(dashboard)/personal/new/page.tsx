"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useState, useRef } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { createPersonalExpense } from "@/lib/appwrite/expenses";
import { personalExpenseSchema, type PersonalExpenseValues } from "@/lib/validators";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

export default function NewPersonalExpensePage() {
  const router = useRouter();
  const { profile } = useAuth();
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalExpenseValues>({
    resolver: zodResolver(personalExpenseSchema),
    defaultValues: {
      expense_date: new Date(),
      is_recurring: false,
    },
  });

  async function onSubmit(data: PersonalExpenseValues) {
    if (!profile?.user_id) return;
    try {
      await createPersonalExpense(profile.user_id, {
        ...data,
        receipt_file: receiptFile ?? undefined,
      });
      toast.success("Expense added!");
      router.push("/personal");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add expense");
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/personal"
          className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={17} />
        </Link>
        <div>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-white">
            Add Personal Expense
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Private — only visible to you</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              {...register("title")}
              placeholder="e.g. Lunch, Groceries, Netflix..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.title.message}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Amount <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-medium">
                {profile?.currency === "USD" ? "$" : profile?.currency === "EUR" ? "€" : "₹"}
              </span>
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                  />
                )}
              />
            </div>
            {errors.amount && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Category <span className="text-rose-400">*</span>
            </label>
            <select
              {...register("category")}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            >
              <option value="">Select category</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.category.message}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Date <span className="text-rose-400">*</span>
            </label>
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

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Note <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <textarea
              {...register("note")}
              rows={2}
              placeholder="Add a note..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition resize-none"
            />
          </div>

          {/* Recurring */}
          <div className="flex items-center gap-3">
            <Controller
              name="is_recurring"
              control={control}
              render={({ field }) => (
                <input
                  type="checkbox"
                  id="recurring"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300 text-emerald-500 focus:ring-emerald-500"
                />
              )}
            />
            <label htmlFor="recurring" className="text-sm text-zinc-700 dark:text-zinc-300">
              Mark as recurring expense
            </label>
          </div>
        </div>

        {/* Receipt Upload */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            Receipt <span className="text-zinc-400 font-normal">(optional)</span>
          </label>

          {receiptFile ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
                <Upload size={14} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{receiptFile.name}</p>
                <p className="text-xs text-zinc-400">{(receiptFile.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptFile(null)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-400"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-4 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 transition-colors flex flex-col items-center gap-2 text-zinc-400 hover:text-emerald-500"
            >
              <Upload size={20} />
              <span className="text-sm">Click to upload receipt</span>
              <span className="text-xs">PNG, JPG, PDF up to 5MB</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                if (file.size > 5 * 1024 * 1024) {
                  toast.error("File too large. Max 5MB.");
                  return;
                }
                setReceiptFile(file);
              }
            }}
          />
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <Link
            href="/personal"
            className="flex-1 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 text-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {isSubmitting ? "Saving..." : "Save Expense"}
          </button>
        </div>
      </form>
    </div>
  );
}
