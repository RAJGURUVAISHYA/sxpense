// ─── User ────────────────────────────────────────────────────────────────────

export interface UserProfile {
  $id: string;
  user_id: string;
  name: string;
  email: string;
  avatar_url?: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

// ─── Group ───────────────────────────────────────────────────────────────────

export type GroupType = "roommates" | "trip" | "couple" | "family" | "friends" | "other";

export interface Group {
  $id: string;
  name: string;
  description?: string;
  icon_url?: string;
  password: string;
  created_by: string;
  group_type: GroupType;
  created_at: string;
  updated_at: string;
}

export type MemberRole = "admin" | "member";
export type MemberStatus = "pending" | "approved";

export interface GroupMember {
  $id: string;
  group_id: string;
  user_id: string;
  role: MemberRole;
  status: MemberStatus;
  joined_at: string;
  // Joined user profile
  profile?: UserProfile;
}

// ─── Expense ─────────────────────────────────────────────────────────────────

export type ExpenseType = "personal" | "shared";
export type SplitType = "equal" | "exact" | "percentage" | "shares";

export interface Expense {
  $id: string;
  type: ExpenseType;
  group_id?: string;
  created_by: string;
  title: string;
  amount: number;
  category: string;
  paid_by_user_id: string;
  expense_date: string;
  note?: string;
  receipt_url?: string;
  split_type?: SplitType;
  is_recurring: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  participants?: ExpenseParticipant[];
  paid_by_profile?: UserProfile;
}

export interface ExpenseParticipant {
  $id: string;
  expense_id: string;
  user_id: string;
  owed_amount: number;
  percentage?: number;
  share_units?: number;
  // Joined
  profile?: UserProfile;
}

// ─── Settlement ───────────────────────────────────────────────────────────────

export type SettlementStatus = "pending" | "completed";

export interface Settlement {
  $id: string;
  group_id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  status: SettlementStatus;
  note?: string;
  created_at: string;
  settled_at?: string;
  // Joined
  from_profile?: UserProfile;
  to_profile?: UserProfile;
}

// ─── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  $id: string;
  user_id?: string;
  name: string;
  type: "personal" | "shared" | "both";
  icon?: string;
  created_at: string;
}

// ─── Balance / Settlement ────────────────────────────────────────────────────

export interface MemberBalance {
  user_id: string;
  profile: UserProfile;
  total_paid: number;
  total_owed: number;
  net_balance: number; // positive = should receive, negative = owes
}

export interface SettlementSuggestion {
  from_user_id: string;
  to_user_id: string;
  amount: number;
  from_profile?: UserProfile;
  to_profile?: UserProfile;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardSummary {
  monthly_personal_spend: number;
  total_you_owe: number;
  total_you_receive: number;
  recent_expenses: Expense[];
  group_summaries: GroupSummary[];
}

export interface GroupSummary {
  group: Group;
  total_spend: number;
  member_count: number;
  your_balance: number;
}

// ─── Form Types ──────────────────────────────────────────────────────────────

export interface CreatePersonalExpenseInput {
  title: string;
  amount: number;
  category: string;
  expense_date: Date;
  note?: string;
  is_recurring?: boolean;
  receipt_file?: File;
}

export interface UpdatePersonalExpenseInput extends Partial<CreatePersonalExpenseInput> {
  id: string;
}

export interface CreateGroupInput {
  name: string;
  description?: string;
  group_type: GroupType;
  password: string;
}

export interface CreateSharedExpenseInput {
  title: string;
  amount: number;
  category: string;
  paid_by_user_id: string;
  expense_date: Date;
  split_type: SplitType;
  participants: ParticipantSplit[];
  note?: string;
  receipt_file?: File;
}

export interface ParticipantSplit {
  user_id: string;
  owed_amount?: number;
  percentage?: number;
  share_units?: number;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface AppwriteListResponse<T> {
  total: number;
  documents: T[];
}

export interface ApiError {
  message: string;
  code?: number;
}
