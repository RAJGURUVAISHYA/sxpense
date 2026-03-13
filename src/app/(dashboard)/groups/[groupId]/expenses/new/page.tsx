"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/features/auth/auth-provider";
import { createSharedExpense } from "@/lib/appwrite/expenses";
import { getGroupById, getGroupMembers } from "@/lib/appwrite/groups";
import { sharedExpenseSchema, type SharedExpenseValues } from "@/lib/validators";
import { EXPENSE_CATEGORIES, SPLIT_TYPES } from "@/lib/constants";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";
import type { GroupMember } from "@/lib/types";

export default function NewSharedExpensePage() {
  const params = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const groupId = params.groupId as string;

  const [members, setMembers] = useState<GroupMember[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [, memberList] = await Promise.all([
          getGroupById(groupId),
          getGroupMembers(groupId),
        ]);
        setMembers(memberList);
        setSelectedParticipants(memberList.map((m) => m.user_id));
      } catch {
        toast.error("Failed to load group");
        router.push(`/groups/${groupId}`);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [groupId, router]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SharedExpenseValues>({
    resolver: zodResolver(sharedExpenseSchema),
    defaultValues: {
      expense_date: new Date(),
      split_type: "equal",
      participants: [],
    },
  });

  const splitType = useWatch({ control, name: "split_type" });
  const amount = useWatch({ control, name: "amount" });

  // Update participants when selection changes
  useEffect(() => {
    setValue(
      "participants",
      selectedParticipants.map((uid) => ({ user_id: uid }))
    );
  }, [selectedParticipants, setValue]);

  async function onSubmit(data: SharedExpenseValues) {
    if (!profile?.user_id) return;
    if (selectedParticipants.length === 0) {
      toast.error("Select at least one participant");
      return;
    }
    try {
      await createSharedExpense(
        profile.user_id,
        groupId,
        members.map((m) => m.user_id),
        {
          ...data,
          participants: selectedParticipants.map((uid) => ({
            user_id: uid,
            owed_amount: data.split_type === "exact"
              ? (data.participants.find((p) => p.user_id === uid)?.owed_amount ?? 0)
              : undefined,
            percentage: data.split_type === "percentage"
              ? (data.participants.find((p) => p.user_id === uid)?.percentage ?? 0)
              : undefined,
            share_units: data.split_type === "shares"
              ? (data.participants.find((p) => p.user_id === uid)?.share_units ?? 1)
              : undefined,
          })),
        }
      );
      toast.success("Expense added to group!");
      router.push(`/groups/${groupId}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add expense");
    }
  }

  const equalShare = selectedParticipants.length > 0 && amount
    ? amount / selectedParticipants.length
    : 0;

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
      <div className="flex items-center gap-3 mb-6">
        <Link
          href={`/groups/${groupId}`}
          className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={17} />
        </Link>
        <div>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-white">
            Add Group Expense
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Shared expense with split</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Basic Info */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              {...register("title")}
              placeholder="e.g. Dinner, Gas, Groceries..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            {errors.title && <p className="mt-1.5 text-xs text-rose-500">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Amount <span className="text-rose-400">*</span>
            </label>
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                />
              )}
            />
            {errors.amount && <p className="mt-1.5 text-xs text-rose-500">{errors.amount.message}</p>}
          </div>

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
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
            {errors.category && <p className="mt-1.5 text-xs text-rose-500">{errors.category.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Paid by <span className="text-rose-400">*</span>
            </label>
            <select
              {...register("paid_by_user_id")}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            >
              <option value="">Who paid?</option>
              {members.map((m) => (
                <option key={m.$id} value={m.user_id}>
                  {m.user_id === profile?.user_id ? "You" : `Member ${m.user_id.slice(0, 8)}`}
                </option>
              ))}
            </select>
            {errors.paid_by_user_id && <p className="mt-1.5 text-xs text-rose-500">{errors.paid_by_user_id.message}</p>}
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
              placeholder="Optional note..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition resize-none"
            />
          </div>
        </div>

        {/* Split Type */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            Split type
          </label>
          <Controller
            name="split_type"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2">
                {SPLIT_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => field.onChange(type.value)}
                    className={cn(
                      "flex items-start gap-2 p-3 rounded-xl border-2 text-left transition-all",
                      field.value === type.value
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                        : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700"
                    )}
                  >
                    <span className="text-base mt-0.5">{type.icon}</span>
                    <div>
                      <p className={cn(
                        "text-xs font-medium",
                        field.value === type.value ? "text-emerald-700 dark:text-emerald-300" : "text-zinc-700 dark:text-zinc-300"
                      )}>
                        {type.label}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">{type.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          />
        </div>

        {/* Participants */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Participants
            </label>
            <button
              type="button"
              onClick={() =>
                setSelectedParticipants(
                  selectedParticipants.length === members.length
                    ? []
                    : members.map((m) => m.user_id)
                )
              }
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {selectedParticipants.length === members.length ? "Deselect all" : "Select all"}
            </button>
          </div>
          <div className="space-y-2">
            {members.map((member) => {
              const isSelected = selectedParticipants.includes(member.user_id);
              return (
                <div
                  key={member.$id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all",
                    isSelected
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                      : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700"
                  )}
                  onClick={() =>
                    setSelectedParticipants((prev) =>
                      isSelected
                        ? prev.filter((uid) => uid !== member.user_id)
                        : [...prev, member.user_id]
                    )
                  }
                >
                  <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0", getAvatarColor(member.user_id))}>
                    {getInitials(member.user_id === profile?.user_id ? (profile.name ?? "You") : `M${member.user_id.slice(0, 1)}`)}
                  </div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-white flex-1">
                    {member.user_id === profile?.user_id ? "You" : `Member ${member.user_id.slice(0, 8)}`}
                  </p>
                  {splitType === "equal" && isSelected && amount && (
                    <span className="text-xs font-mono text-zinc-500">
                      ₹{equalShare.toFixed(2)}
                    </span>
                  )}
                  <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0", isSelected ? "border-emerald-500 bg-emerald-500" : "border-zinc-300 dark:border-zinc-600")}>
                    {isSelected && <Check size={11} className="text-white" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <Link
            href={`/groups/${groupId}`}
            className="flex-1 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 text-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 transition flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {isSubmitting ? "Adding..." : "Add Expense"}
          </button>
        </div>
      </form>
    </div>
  );
}
