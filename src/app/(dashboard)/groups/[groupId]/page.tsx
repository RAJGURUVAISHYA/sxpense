"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Users,
  Receipt,
  Calculator,
  Trash2,
  Check,
  X,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-provider";
import { getGroupById, getGroupMembers, getPendingMembers, approveMember, removeGroupMember, deleteGroup } from "@/lib/appwrite/groups";
import { getGroupExpenses, deleteExpenseWithParticipants } from "@/lib/appwrite/expenses";
import { computeGroupBalances, generateSettlementSuggestions } from "@/lib/appwrite/settlements";
import { getCurrentUserProfile } from "@/lib/appwrite/auth";
import { formatCurrency, formatDate, getInitials, getAvatarColor, cn } from "@/lib/utils";
import { getCategoryById, getGroupTypeById } from "@/lib/constants";
import type { Group, GroupMember, Expense, MemberBalance, SettlementSuggestion, UserProfile } from "@/lib/types";

type Tab = "expenses" | "balances" | "members";

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { profile } = useAuth();
  const groupId = params.groupId as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<MemberBalance[]>([]);
  const [suggestions, setSuggestions] = useState<SettlementSuggestion[]>([]);
  const [tab, setTab] = useState<Tab>("expenses");
  const [isLoading, setIsLoading] = useState(true);
  const [pendingMembers, setPendingMembers] = useState<GroupMember[]>([]);
  const [pendingProfiles, setPendingProfiles] = useState<Record<string, UserProfile>>({});
  const [memberProfiles, setMemberProfiles] = useState<Record<string, UserProfile>>({});
  const currency = profile?.currency ?? "INR";

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [g, memberList, pendingList, expResult] = await Promise.all([
        getGroupById(groupId),
        getGroupMembers(groupId),
        getPendingMembers(groupId),
        getGroupExpenses(groupId, { limit: 50 }),
      ]);
      setGroup(g);
      setMembers(memberList);
      setPendingMembers(pendingList);
      setExpenses(expResult.expenses);

      // Fetch real profiles for all members + pending
      const allMembers = [...memberList, ...pendingList];
      const profileResults = await Promise.all(
        allMembers.map((m) => getCurrentUserProfile(m.user_id))
      );
      const profileMap: Record<string, UserProfile> = {};
      const profiles: UserProfile[] = [];
      const pProfileMap: Record<string, UserProfile> = {};
      for (let i = 0; i < allMembers.length; i++) {
        const p = profileResults[i];
        const m = allMembers[i];
        const fallback: UserProfile = {
          $id: m.$id,
          user_id: m.user_id,
          name: `User ${m.user_id.slice(0, 6)}`,
          email: "",
          currency: "INR",
          created_at: m.joined_at,
          updated_at: m.joined_at,
        };
        const prof = p ?? fallback;
        if (i < memberList.length) {
          profileMap[m.user_id] = prof;
          profiles.push(prof);
        } else {
          pProfileMap[m.user_id] = prof;
        }
      }
      setMemberProfiles(profileMap);
      setPendingProfiles(pProfileMap);
      const bal = await computeGroupBalances(groupId, profiles);
      setBalances(bal);
      setSuggestions(generateSettlementSuggestions(bal));
    } catch {
      toast.error("Failed to load group");
      router.push("/groups");
    } finally {
      setIsLoading(false);
    }
  }, [groupId, router]);

  useEffect(() => { load(); }, [load]);

  async function handleApprove(membershipId: string) {
    try {
      await approveMember(membershipId);
      toast.success("Member approved!");
      load();
    } catch {
      toast.error("Failed to approve member");
    }
  }

  async function handleReject(membershipId: string) {
    if (!confirm("Reject this join request?")) return;
    try {
      await removeGroupMember(membershipId);
      toast.success("Request rejected");
      load();
    } catch {
      toast.error("Failed to reject request");
    }
  }

  async function handleRemoveMember(membershipId: string) {
    if (!confirm("Remove this member?")) return;
    try {
      await removeGroupMember(membershipId);
      toast.success("Member removed");
      load();
    } catch {
      toast.error("Failed to remove member");
    }
  }

  async function handleDeleteExpense(expense: Expense) {
    if (!confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpenseWithParticipants(expense.$id);
      toast.success("Expense deleted");
      load();
    } catch {
      toast.error("Failed to delete expense");
    }
  }

  async function handleDeleteGroup() {
    if (!confirm(`Delete group "${group?.name}"? All expenses will be lost.`)) return;
    try {
      await deleteGroup(groupId);
      toast.success("Group deleted");
      router.push("/groups");
    } catch {
      toast.error("Failed to delete group");
    }
  }

  const totalGroupSpend = expenses.reduce((s, e) => s + e.amount, 0);
  const isOwner = group?.created_by === profile?.user_id;
  const type = group ? getGroupTypeById(group.group_type) : null;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-8 w-48 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
        <div className="h-32 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  if (!group) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href="/groups"
          className="mt-1 w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shrink-0"
        >
          <ArrowLeft size={17} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl">{type?.icon}</span>
            <h1 className="font-display text-2xl font-semibold text-zinc-900 dark:text-white truncate">
              {group.name}
            </h1>
          </div>
          {group.description && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{group.description}</p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {type?.label}
            </span>
            <span className="text-xs text-zinc-400">{members.length} members</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/groups/${groupId}/expenses/new`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-all"
          >
            <Plus size={14} />
            Add
          </Link>
          {isOwner && (
            <button
              onClick={handleDeleteGroup}
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4 text-center">
          <p className="text-xs text-zinc-400 mb-1">Total Spend</p>
          <p className="text-lg font-semibold font-mono text-zinc-900 dark:text-white">
            {formatCurrency(totalGroupSpend, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4 text-center">
          <p className="text-xs text-zinc-400 mb-1">Expenses</p>
          <p className="text-lg font-semibold font-mono text-zinc-900 dark:text-white">
            {expenses.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-4 text-center">
          <p className="text-xs text-zinc-400 mb-1">Members</p>
          <p className="text-lg font-semibold font-mono text-zinc-900 dark:text-white">
            {members.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
        {([
          { key: "expenses", label: "Expenses", icon: Receipt },
          { key: "balances", label: "Balances", icon: Calculator },
          { key: "members", label: "Members", icon: Users },
        ] as { key: Tab; label: string; icon: React.ElementType }[]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all",
              tab === t.key
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
            )}
          >
            <t.icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Expenses */}
      {tab === "expenses" && (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
          {expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-3">
                <Receipt size={20} className="text-zinc-300" />
              </div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">No expenses yet</p>
              <p className="text-xs text-zinc-400 mt-1 mb-4">Add the first expense to this group</p>
              <Link
                href={`/groups/${groupId}/expenses/new`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium"
              >
                <Plus size={14} /> Add expense
              </Link>
            </div>
          ) : (
            expenses.map((expense, i) => {
              const cat = getCategoryById(expense.category);
              return (
                <div
                  key={expense.$id}
                  className={cn(
                    "flex items-center gap-3 p-4 group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors",
                    i !== 0 && "border-t border-zinc-50 dark:border-zinc-800"
                  )}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${cat.color}`}>
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                      {expense.title}
                    </p>
                    <p className="text-xs text-zinc-400">
                      Paid by {memberProfiles[expense.paid_by_user_id]?.name ?? expense.paid_by_user_id.slice(0, 8)} · {formatDate(expense.expense_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <p className="text-sm font-semibold font-mono text-zinc-900 dark:text-white">
                      {formatCurrency(expense.amount, currency)}
                    </p>
                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/groups/${groupId}/expenses/${expense.$id}`}
                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-600 text-xs font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteExpense(expense)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab: Balances */}
      {tab === "balances" && (
        <div className="space-y-4">
          {/* Member Balances */}
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 border-b border-zinc-50 dark:border-zinc-800">
              <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">Member Balances</h3>
            </div>
            {balances.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-8">No balances to show</p>
            ) : (
              balances.map((b) => (
                <div key={b.user_id} className="flex items-center gap-3 p-4 border-b border-zinc-50 dark:border-zinc-800 last:border-b-0">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0",
                      getAvatarColor(b.user_id)
                    )}
                  >
                    {getInitials(b.profile.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-white">{b.profile.name}</p>
                    <p className="text-xs text-zinc-400">
                      Paid {formatCurrency(b.total_paid, currency)} · Owes {formatCurrency(b.total_owed, currency)}
                    </p>
                  </div>
                  <p className={cn(
                    "text-sm font-semibold font-mono",
                    b.net_balance > 0 ? "text-emerald-600 dark:text-emerald-400" :
                    b.net_balance < 0 ? "text-rose-600 dark:text-rose-400" :
                    "text-zinc-400"
                  )}>
                    {b.net_balance > 0 ? "+" : ""}{formatCurrency(b.net_balance, currency)}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Settlement Suggestions */}
          {suggestions.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
              <div className="p-4 border-b border-zinc-50 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">Suggested Settlements</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Minimum transfers to settle all debts</p>
              </div>
              {suggestions.map((s, i) => (
                <div key={i} className="flex items-center gap-3 p-4 border-b border-zinc-50 dark:border-zinc-800 last:border-b-0">
                  <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0", getAvatarColor(s.from_user_id))}>
                    {getInitials(s.from_profile?.name ?? s.from_user_id)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-900 dark:text-white">
                      <span className="font-medium">{s.from_profile?.name ?? s.from_user_id}</span>
                      <span className="text-zinc-400"> pays </span>
                      <span className="font-medium">{s.to_profile?.name ?? s.to_user_id}</span>
                    </p>
                  </div>
                  <p className="text-sm font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(s.amount, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {suggestions.length === 0 && balances.length > 0 && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-100 dark:border-emerald-900 p-5 text-center">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                ✅ All settled up! No payments needed.
              </p>
            </div>
          )}

          <Link
            href={`/groups/${groupId}/settlements`}
            className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            View settlement history →
          </Link>
        </div>
      )}

      {/* Tab: Members */}
      {tab === "members" && (
        <div className="space-y-4">
          {/* Pending Requests (admin only) */}
          {isOwner && pendingMembers.length > 0 && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 overflow-hidden">
              <div className="p-4 border-b border-amber-100 dark:border-amber-800">
                <h3 className="font-semibold text-amber-900 dark:text-amber-200 text-sm">
                  Pending Requests ({pendingMembers.length})
                </h3>
              </div>
              {pendingMembers.map((member, i) => {
                const mp = pendingProfiles[member.user_id];
                return (
                  <div
                    key={member.$id}
                    className={cn(
                      "flex items-center gap-3 p-4",
                      i !== 0 && "border-t border-amber-100 dark:border-amber-800"
                    )}
                  >
                    <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0", getAvatarColor(member.user_id))}>
                      {getInitials(mp?.name ?? member.user_id)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-white">
                        {mp?.name ?? `User ${member.user_id.slice(0, 8)}`}
                      </p>
                      {mp?.email && (
                        <p className="text-xs text-zinc-400">{mp.email}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleApprove(member.$id)}
                        className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-800 transition-colors"
                        title="Approve"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => handleReject(member.$id)}
                        className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-800 transition-colors"
                        title="Reject"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Approved Members */}
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden">
            {members.map((member, i) => {
              const mp = memberProfiles[member.user_id];
              const displayName = member.user_id === profile?.user_id
                ? "You"
                : mp?.name ?? `User ${member.user_id.slice(0, 8)}`;
              return (
              <div
                key={member.$id}
                className={cn(
                  "flex items-center gap-3 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors",
                  i !== 0 && "border-t border-zinc-50 dark:border-zinc-800"
                )}
              >
                <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0", getAvatarColor(member.user_id))}>
                  {getInitials(mp?.name ?? member.user_id)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-white">
                    {displayName}
                    {member.role === "admin" && (
                      <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">admin</span>
                    )}
                  </p>
                  {mp?.email && member.user_id !== profile?.user_id && (
                    <p className="text-xs text-zinc-400">{mp.email}</p>
                  )}
                  <p className="text-xs text-zinc-400">Joined {formatDate(member.joined_at, "MMM dd, yyyy")}</p>
                </div>
                {isOwner && member.user_id !== profile?.user_id && (
                  <button
                    onClick={() => handleRemoveMember(member.$id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              );
            })}
          </div>

          {/* Share Group Info (admin only) */}
          {isOwner && group && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5">
              <h3 className="font-semibold text-zinc-900 dark:text-white text-sm mb-3">
                Share with others
              </h3>
              <p className="text-xs text-zinc-400 mb-3">
                Share the Group ID and password so others can request to join.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 w-20 shrink-0">Group ID</span>
                  <code className="flex-1 text-xs bg-zinc-50 dark:bg-zinc-800 px-3 py-2 rounded-lg font-mono text-zinc-700 dark:text-zinc-300 truncate">
                    {group.$id}
                  </code>
                  <button
                    onClick={() => { navigator.clipboard.writeText(group.$id); toast.success("Group ID copied!"); }}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 w-20 shrink-0">Password</span>
                  <code className="flex-1 text-xs bg-zinc-50 dark:bg-zinc-800 px-3 py-2 rounded-lg font-mono text-zinc-700 dark:text-zinc-300 truncate">
                    {group.password}
                  </code>
                  <button
                    onClick={() => { navigator.clipboard.writeText(group.password); toast.success("Password copied!"); }}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
