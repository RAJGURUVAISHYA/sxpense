import { ID, Query, Permission, Role } from "appwrite";
import { databases, DB_ID, COLLECTIONS } from "./client";
import type {
  Settlement,
  MemberBalance,
  SettlementSuggestion,
  UserProfile,
} from "@/lib/types";
import { getGroupExpenses, getExpenseParticipants } from "./expenses";
import { getGroupMembers } from "./groups";

// ─── Balance Calculation ─────────────────────────────────────────────────────

export async function computeGroupBalances(
  groupId: string,
  memberProfiles: UserProfile[]
): Promise<MemberBalance[]> {
  const { expenses } = await getGroupExpenses(groupId);

  // Initialize balance map
  const paidMap: Record<string, number> = {};
  const owedMap: Record<string, number> = {};
  memberProfiles.forEach((p) => {
    paidMap[p.user_id] = 0;
    owedMap[p.user_id] = 0;
  });

  for (const expense of expenses) {
    // Track who paid
    if (paidMap[expense.paid_by_user_id] !== undefined) {
      paidMap[expense.paid_by_user_id] += expense.amount;
    }

    // Track what each owes
    const participants = await getExpenseParticipants(expense.$id);
    for (const p of participants) {
      if (owedMap[p.user_id] !== undefined) {
        owedMap[p.user_id] += p.owed_amount;
      }
    }
  }

  return memberProfiles.map((profile) => {
    const total_paid = paidMap[profile.user_id] ?? 0;
    const total_owed = owedMap[profile.user_id] ?? 0;
    return {
      user_id: profile.user_id,
      profile,
      total_paid,
      total_owed,
      net_balance: parseFloat((total_paid - total_owed).toFixed(2)),
    };
  });
}

// ─── Settlement Suggestions (Simplified Debt Algorithm) ──────────────────────

export function generateSettlementSuggestions(
  balances: MemberBalance[]
): SettlementSuggestion[] {
  const suggestions: SettlementSuggestion[] = [];
  const TOLERANCE = 0.01;

  // Separate creditors (net > 0) and debtors (net < 0)
  const creditors = balances
    .filter((b) => b.net_balance > TOLERANCE)
    .map((b) => ({ ...b, remaining: b.net_balance }));
  const debtors = balances
    .filter((b) => b.net_balance < -TOLERANCE)
    .map((b) => ({ ...b, remaining: Math.abs(b.net_balance) }));

  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const amount = Math.min(creditor.remaining, debtor.remaining);

    if (amount > TOLERANCE) {
      suggestions.push({
        from_user_id: debtor.user_id,
        to_user_id: creditor.user_id,
        amount: parseFloat(amount.toFixed(2)),
        from_profile: debtor.profile,
        to_profile: creditor.profile,
      });
    }

    creditor.remaining -= amount;
    debtor.remaining -= amount;

    if (creditor.remaining < TOLERANCE) ci++;
    if (debtor.remaining < TOLERANCE) di++;
  }

  return suggestions;
}

// ─── Settlement Records ───────────────────────────────────────────────────────

export async function createSettlement(
  groupId: string,
  fromUserId: string,
  toUserId: string,
  amount: number,
  note?: string
): Promise<Settlement> {
  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.SETTLEMENTS,
    ID.unique(),
    {
      group_id: groupId,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      amount,
      status: "pending",
      note: note ?? null,
      created_at: new Date().toISOString(),
      settled_at: null,
    },
    [
      Permission.read(Role.user(fromUserId)),
      Permission.read(Role.user(toUserId)),
      Permission.write(Role.user(fromUserId)),
      Permission.write(Role.user(toUserId)),
    ]
  );
  return doc as unknown as Settlement;
}

export async function markSettlementComplete(settlementId: string): Promise<Settlement> {
  const doc = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.SETTLEMENTS,
    settlementId,
    {
      status: "completed",
      settled_at: new Date().toISOString(),
    }
  );
  return doc as unknown as Settlement;
}

export async function getGroupSettlements(groupId: string): Promise<Settlement[]> {
  const result = await databases.listDocuments(DB_ID, COLLECTIONS.SETTLEMENTS, [
    Query.equal("group_id", groupId),
    Query.orderDesc("created_at"),
  ]);
  return result.documents as unknown as Settlement[];
}

export async function deleteSettlement(settlementId: string): Promise<void> {
  await databases.deleteDocument(DB_ID, COLLECTIONS.SETTLEMENTS, settlementId);
}
