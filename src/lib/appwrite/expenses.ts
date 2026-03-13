import { ID, Query, Permission, Role } from "appwrite";
import { databases, storage, DB_ID, COLLECTIONS, BUCKETS } from "./client";
import type {
  Expense,
  ExpenseParticipant,
  CreatePersonalExpenseInput,
  CreateSharedExpenseInput,
  SplitType,
  ParticipantSplit,
} from "@/lib/types";

// ─── Personal Expenses ────────────────────────────────────────────────────────

export async function createPersonalExpense(
  userId: string,
  input: CreatePersonalExpenseInput
): Promise<Expense> {
  let receiptUrl: string | undefined;

  if (input.receipt_file) {
    const file = await storage.createFile(
      BUCKETS.RECEIPTS,
      ID.unique(),
      input.receipt_file,
      [Permission.read(Role.user(userId))]
    );
    receiptUrl = file.$id;
  }

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.EXPENSES,
    ID.unique(),
    {
      type: "personal",
      created_by: userId,
      paid_by_user_id: userId,
      title: input.title,
      amount: input.amount,
      category: input.category,
      expense_date: input.expense_date.toISOString(),
      note: input.note ?? null,
      receipt_url: receiptUrl ?? null,
      is_recurring: input.is_recurring ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    [Permission.read(Role.user(userId)), Permission.write(Role.user(userId))]
  );

  return doc as unknown as Expense;
}

export async function getPersonalExpenses(
  userId: string,
  options?: {
    category?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    limit?: number;
    offset?: number;
  }
): Promise<{ total: number; expenses: Expense[] }> {
  const queries = [
    Query.equal("type", "personal"),
    Query.equal("created_by", userId),
    Query.orderDesc("expense_date"),
  ];

  if (options?.category) queries.push(Query.equal("category", options.category));
  if (options?.startDate) queries.push(Query.greaterThanEqual("expense_date", options.startDate.toISOString()));
  if (options?.endDate) queries.push(Query.lessThanEqual("expense_date", options.endDate.toISOString()));
  if (options?.search) queries.push(Query.search("title", options.search));
  if (options?.limit) queries.push(Query.limit(options.limit));
  if (options?.offset) queries.push(Query.offset(options.offset));

  const result = await databases.listDocuments(DB_ID, COLLECTIONS.EXPENSES, queries);
  return {
    total: result.total,
    expenses: result.documents as unknown as Expense[],
  };
}

export async function getExpenseById(expenseId: string): Promise<Expense> {
  const doc = await databases.getDocument(DB_ID, COLLECTIONS.EXPENSES, expenseId);
  return doc as unknown as Expense;
}

export async function updateExpense(
  expenseId: string,
  userId: string,
  data: Partial<Omit<Expense, "$id" | "created_by" | "created_at">>
): Promise<Expense> {
  const doc = await databases.updateDocument(DB_ID, COLLECTIONS.EXPENSES, expenseId, {
    ...data,
    updated_at: new Date().toISOString(),
  });
  return doc as unknown as Expense;
}

export async function deleteExpense(expenseId: string): Promise<void> {
  await databases.deleteDocument(DB_ID, COLLECTIONS.EXPENSES, expenseId);
}

// ─── Shared Expenses ──────────────────────────────────────────────────────────

export async function createSharedExpense(
  userId: string,
  groupId: string,
  memberIds: string[],
  input: CreateSharedExpenseInput
): Promise<Expense> {
  let receiptUrl: string | undefined;

  if (input.receipt_file) {
    const permissions = memberIds.flatMap((mid) => [
      Permission.read(Role.user(mid)),
    ]);
    const file = await storage.createFile(
      BUCKETS.RECEIPTS,
      ID.unique(),
      input.receipt_file,
      permissions
    );
    receiptUrl = file.$id;
  }

  const memberPermissions = memberIds.flatMap((mid) => [
    Permission.read(Role.user(mid)),
    Permission.write(Role.user(userId)), // only creator can edit
  ]);

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.EXPENSES,
    ID.unique(),
    {
      type: "shared",
      group_id: groupId,
      created_by: userId,
      paid_by_user_id: input.paid_by_user_id,
      title: input.title,
      amount: input.amount,
      category: input.category,
      expense_date: input.expense_date.toISOString(),
      note: input.note ?? null,
      receipt_url: receiptUrl ?? null,
      split_type: input.split_type,
      is_recurring: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    memberPermissions
  );

  const expense = doc as unknown as Expense;

  // Create participant records
  const participants = computeParticipants(
    expense.$id,
    input.amount,
    input.split_type,
    input.participants
  );

  for (const p of participants) {
    await databases.createDocument(
      DB_ID,
      COLLECTIONS.EXPENSE_PARTICIPANTS,
      ID.unique(),
      p,
      memberPermissions
    );
  }

  return expense;
}

function computeParticipants(
  expenseId: string,
  totalAmount: number,
  splitType: SplitType,
  participants: ParticipantSplit[]
): Omit<ExpenseParticipant, "$id">[] {
  switch (splitType) {
    case "equal": {
      const each = totalAmount / participants.length;
      return participants.map((p) => ({
        expense_id: expenseId,
        user_id: p.user_id,
        owed_amount: parseFloat(each.toFixed(2)),
      }));
    }
    case "exact": {
      return participants.map((p) => ({
        expense_id: expenseId,
        user_id: p.user_id,
        owed_amount: p.owed_amount ?? 0,
      }));
    }
    case "percentage": {
      return participants.map((p) => ({
        expense_id: expenseId,
        user_id: p.user_id,
        owed_amount: parseFloat(((totalAmount * (p.percentage ?? 0)) / 100).toFixed(2)),
        percentage: p.percentage,
      }));
    }
    case "shares": {
      const totalShares = participants.reduce((sum, p) => sum + (p.share_units ?? 1), 0);
      return participants.map((p) => ({
        expense_id: expenseId,
        user_id: p.user_id,
        owed_amount: parseFloat(((totalAmount * (p.share_units ?? 1)) / totalShares).toFixed(2)),
        share_units: p.share_units,
      }));
    }
  }
}

export async function getGroupExpenses(
  groupId: string,
  options?: { limit?: number; offset?: number }
): Promise<{ total: number; expenses: Expense[] }> {
  const queries = [
    Query.equal("type", "shared"),
    Query.equal("group_id", groupId),
    Query.orderDesc("expense_date"),
  ];
  if (options?.limit) queries.push(Query.limit(options.limit));
  if (options?.offset) queries.push(Query.offset(options.offset));

  const result = await databases.listDocuments(DB_ID, COLLECTIONS.EXPENSES, queries);
  return {
    total: result.total,
    expenses: result.documents as unknown as Expense[],
  };
}

export async function getExpenseParticipants(
  expenseId: string
): Promise<ExpenseParticipant[]> {
  const result = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.EXPENSE_PARTICIPANTS,
    [Query.equal("expense_id", expenseId)]
  );
  return result.documents as unknown as ExpenseParticipant[];
}

export async function deleteExpenseWithParticipants(expenseId: string): Promise<void> {
  const participants = await getExpenseParticipants(expenseId);
  for (const p of participants) {
    await databases.deleteDocument(DB_ID, COLLECTIONS.EXPENSE_PARTICIPANTS, p.$id);
  }
  await databases.deleteDocument(DB_ID, COLLECTIONS.EXPENSES, expenseId);
}

// ─── Receipt Storage ──────────────────────────────────────────────────────────

export function getReceiptPreviewUrl(fileId: string): string {
  return `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${BUCKETS.RECEIPTS}/files/${fileId}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}`;
}
