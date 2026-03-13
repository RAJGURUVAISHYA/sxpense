"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-provider";
import {
  getGroupSettlements,
  markSettlementComplete,
  computeGroupBalances,
  generateSettlementSuggestions,
  createSettlement,
} from "@/lib/appwrite/settlements";
import { getGroupMembers } from "@/lib/appwrite/groups";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import type { Settlement, SettlementSuggestion, UserProfile } from "@/lib/types";

export default function SettlementsPage() {
  const params = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const groupId = params.groupId as string;

  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [suggestions, setSuggestions] = useState<SettlementSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const currency = profile?.currency ?? "INR";

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [memberList, settleList] = await Promise.all([
        getGroupMembers(groupId),
        getGroupSettlements(groupId),
      ]);
      setSettlements(settleList);

      const profiles: UserProfile[] = memberList.map((m) => ({
        $id: m.$id,
        user_id: m.user_id,
        name: m.user_id === profile?.user_id ? (profile?.name ?? "You") : `Member ${m.user_id.slice(0, 6)}`,
        email: "",
        currency: "INR",
        created_at: m.joined_at,
        updated_at: m.joined_at,
      }));

      const balances = await computeGroupBalances(groupId, profiles);
      const sugg = generateSettlementSuggestions(balances);
      setSuggestions(sugg);
    } catch {
      toast.error("Failed to load settlements");
    } finally {
      setIsLoading(false);
    }
  }, [groupId, profile]);

  useEffect(() => { load(); }, [load]);

  async function handleMarkComplete(settlementId: string) {
    try {
      await markSettlementComplete(settlementId);
      toast.success("Settlement marked as complete!");
      load();
    } catch {
      toast.error("Failed to update settlement");
    }
  }

  async function handleRecordSettlement(suggestion: SettlementSuggestion) {
    if (!profile?.user_id) return;
    try {
      await createSettlement(
        groupId,
        suggestion.from_user_id,
        suggestion.to_user_id,
        suggestion.amount
      );
      toast.success("Settlement recorded!");
      load();
    } catch {
      toast.error("Failed to record settlement");
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href={`/groups/${groupId}`}
          className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={17} />
        </Link>
        <div>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-white">
            Settlements
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Track and record payments</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
              <div className="p-4 border-b border-zinc-50 dark:border-zinc-800">
                <h2 className="font-semibold text-zinc-900 dark:text-white text-sm">
                  Suggested Settlements
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Minimum {suggestions.length} payment{suggestions.length !== 1 ? "s" : ""} to settle all balances
                </p>
              </div>
              {suggestions.map((s, i) => (
                <div key={i} className={cn(
                  "flex items-center gap-3 p-4",
                  i !== 0 && "border-t border-zinc-50 dark:border-zinc-800"
                )}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-900 dark:text-white">
                      <span className="font-semibold">{s.from_profile?.name ?? s.from_user_id.slice(0, 8)}</span>
                      <span className="text-zinc-400"> → </span>
                      <span className="font-semibold">{s.to_profile?.name ?? s.to_user_id.slice(0, 8)}</span>
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">Suggested transfer</p>
                  </div>
                  <p className="text-sm font-semibold font-mono text-zinc-900 dark:text-white">
                    {formatCurrency(s.amount, currency)}
                  </p>
                  <button
                    onClick={() => handleRecordSettlement(s)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors"
                  >
                    Record
                  </button>
                </div>
              ))}
            </div>
          )}

          {suggestions.length === 0 && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-100 dark:border-emerald-900 p-6 text-center">
              <CheckCircle2 size={28} className="mx-auto text-emerald-500 mb-2" />
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">All settled up!</p>
              <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70 mt-1">
                No payments needed between group members.
              </p>
            </div>
          )}

          {/* Settlement History */}
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 border-b border-zinc-50 dark:border-zinc-800">
              <h2 className="font-semibold text-zinc-900 dark:text-white text-sm">Settlement History</h2>
            </div>
            {settlements.length === 0 ? (
              <div className="py-12 text-center">
                <Clock size={24} className="mx-auto text-zinc-300 mb-2" />
                <p className="text-sm text-zinc-400">No settlements recorded yet</p>
              </div>
            ) : (
              settlements.map((s, i) => (
                <div
                  key={s.$id}
                  className={cn(
                    "flex items-center gap-3 p-4",
                    i !== 0 && "border-t border-zinc-50 dark:border-zinc-800"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-900 dark:text-white">
                      <span className="font-medium">{s.from_user_id.slice(0, 8)}</span>
                      <span className="text-zinc-400"> → </span>
                      <span className="font-medium">{s.to_user_id.slice(0, 8)}</span>
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {formatDate(s.created_at)}
                      {s.note && ` · ${s.note}`}
                    </p>
                  </div>
                  <p className="text-sm font-mono font-semibold text-zinc-900 dark:text-white">
                    {formatCurrency(s.amount, currency)}
                  </p>
                  {s.status === "pending" ? (
                    <button
                      onClick={() => handleMarkComplete(s.$id)}
                      className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Mark done
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                      <CheckCircle2 size={11} /> Done
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
