"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/features/auth/auth-provider";
import { createGroup } from "@/lib/appwrite/groups";
import { createGroupSchema, type CreateGroupValues } from "@/lib/validators";
import { GROUP_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function NewGroupPage() {
  const router = useRouter();
  const { profile } = useAuth();

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { group_type: "friends" },
  });

  const selectedType = watch("group_type");

  async function onSubmit(data: CreateGroupValues) {
    if (!profile?.user_id) return;
    try {
      const group = await createGroup(profile.user_id, data);
      toast.success(`Group "${group.name}" created!`);
      router.push(`/groups/${group.$id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create group");
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/groups"
          className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={17} />
        </Link>
        <div>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-white">
            Create Group
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Split expenses with others</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 space-y-5">
          {/* Group Type */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
              Group type <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {GROUP_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setValue("group_type", type.value)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-center transition-all",
                    selectedType === type.value
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                      : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700"
                  )}
                >
                  <span className="text-xl">{type.icon}</span>
                  <span className={cn(
                    "text-xs font-medium",
                    selectedType === type.value
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-zinc-600 dark:text-zinc-400"
                  )}>
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Group Name */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Group name <span className="text-rose-400">*</span>
            </label>
            <input
              {...register("name")}
              placeholder={
                selectedType === "roommates" ? "Flat 304 Expenses" :
                selectedType === "trip" ? "Goa Trip 2025" :
                selectedType === "family" ? "Family Expenses" :
                "Group name..."
              }
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Description <span className="text-zinc-400 font-normal">(optional)</span>
            </label>
            <textarea
              {...register("description")}
              rows={2}
              placeholder="Add a short description..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition resize-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Group password <span className="text-rose-400">*</span>
            </label>
            <input
              {...register("password")}
              type="text"
              placeholder="Set a password for members to join"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.password.message}</p>
            )}
            <p className="mt-1.5 text-xs text-zinc-400">
              Share this password with people who want to join your group.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/groups"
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
            {isSubmitting ? "Creating..." : "Create Group"}
          </button>
        </div>
      </form>
    </div>
  );
}
