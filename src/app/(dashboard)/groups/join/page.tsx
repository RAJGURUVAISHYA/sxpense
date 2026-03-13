"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/features/auth/auth-provider";
import { requestJoinGroup } from "@/lib/appwrite/groups";

export default function JoinGroupPage() {
  const router = useRouter();
  const { profile } = useAuth();
  const [groupId, setGroupId] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.user_id || !groupId.trim() || !password.trim()) return;

    setIsSubmitting(true);
    try {
      await requestJoinGroup(groupId.trim(), password.trim(), profile.user_id);
      toast.success("Join request sent! Waiting for admin approval.");
      router.push("/groups");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to join group";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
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
            Join Group
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Enter the group ID and password to request access</p>
        </div>
      </div>

      <form onSubmit={handleJoin} className="space-y-5">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Group ID <span className="text-rose-400">*</span>
            </label>
            <input
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              placeholder="Paste the group ID here"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Password <span className="text-rose-400">*</span>
            </label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Enter the group password"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>
        </div>

        <p className="text-xs text-zinc-400 text-center">
          Ask the group admin for the Group ID and password. Your request will need admin approval.
        </p>

        <div className="flex gap-3">
          <Link
            href="/groups"
            className="flex-1 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 text-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !groupId.trim() || !password.trim()}
            className="flex-1 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <LogIn size={15} />
            )}
            {isSubmitting ? "Requesting..." : "Request to Join"}
          </button>
        </div>
      </form>
    </div>
  );
}
