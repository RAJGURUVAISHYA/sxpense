import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInValues = z.infer<typeof signInSchema>;

// ─── Email Verification & Password Reset ─────────────────────────────────────

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only numbers"),
});

export type OtpValues = z.infer<typeof otpSchema>;

export const forgotPasswordEmailSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type ForgotPasswordEmailValues = z.infer<typeof forgotPasswordEmailSchema>;

export const resetPasswordSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only numbers"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

// ─── Personal Expense ─────────────────────────────────────────────────────────

export const personalExpenseSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title too long"),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than zero"),
  category: z.string().min(1, "Category is required"),
  expense_date: z.date({ required_error: "Date is required" }),
  note: z.string().max(500).optional(),
  is_recurring: z.boolean().default(false),
});

export type PersonalExpenseValues = z.infer<typeof personalExpenseSchema>;

// ─── Group ────────────────────────────────────────────────────────────────────

export const createGroupSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters").max(60),
  description: z.string().max(200).optional(),
  group_type: z.enum(["roommates", "trip", "couple", "family", "friends", "other"]),
  password: z.string().min(4, "Password must be at least 4 characters").max(50),
});

export type CreateGroupValues = z.infer<typeof createGroupSchema>;

export const joinGroupSchema = z.object({
  groupId: z.string().min(1, "Group ID is required"),
  password: z.string().min(1, "Password is required"),
});

// ─── Shared Expense ───────────────────────────────────────────────────────────

export const participantSchema = z.object({
  user_id: z.string(),
  owed_amount: z.number().optional(),
  percentage: z.number().min(0).max(100).optional(),
  share_units: z.number().positive().optional(),
});

export const sharedExpenseSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than zero"),
  category: z.string().min(1, "Category is required"),
  paid_by_user_id: z.string().min(1, "Payer is required"),
  expense_date: z.date({ required_error: "Date is required" }),
  split_type: z.enum(["equal", "exact", "percentage", "shares"]),
  participants: z.array(participantSchema).min(1, "At least one participant required"),
  note: z.string().max(500).optional(),
});

export type SharedExpenseValues = z.infer<typeof sharedExpenseSchema>;

// ─── Settlement ───────────────────────────────────────────────────────────────

export const settlementSchema = z.object({
  from_user_id: z.string().min(1),
  to_user_id: z.string().min(1),
  amount: z.number().positive("Amount must be positive"),
  note: z.string().max(200).optional(),
});

export type SettlementValues = z.infer<typeof settlementSchema>;

// ─── Settings ────────────────────────────────────────────────────────────────

export const profileSettingsSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  currency: z.string().min(1, "Currency is required"),
});

export type ProfileSettingsValues = z.infer<typeof profileSettingsSchema>;
