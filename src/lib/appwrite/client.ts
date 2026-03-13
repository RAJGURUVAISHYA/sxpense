import { Client, Account, Databases, Storage } from "appwrite";

const client = new Client()
  .setEndpoint("https://fra.cloud.appwrite.io/v1")
  .setProject("69b065e7002ebec14c70");

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export { client };

// ─── Appwrite IDs ─────────────────────────────────────────────────────────────

export const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;

export const COLLECTIONS = {
  USERS_PROFILE: process.env.NEXT_PUBLIC_APPWRITE_USERS_PROFILE_COLLECTION_ID!,
  GROUPS: process.env.NEXT_PUBLIC_APPWRITE_GROUPS_COLLECTION_ID!,
  GROUP_MEMBERS: process.env.NEXT_PUBLIC_APPWRITE_GROUP_MEMBERS_COLLECTION_ID!,
  EXPENSES: process.env.NEXT_PUBLIC_APPWRITE_EXPENSES_COLLECTION_ID!,
  EXPENSE_PARTICIPANTS: process.env.NEXT_PUBLIC_APPWRITE_EXPENSE_PARTICIPANTS_COLLECTION_ID!,
  SETTLEMENTS: process.env.NEXT_PUBLIC_APPWRITE_SETTLEMENTS_COLLECTION_ID!,
  CATEGORIES: process.env.NEXT_PUBLIC_APPWRITE_CATEGORIES_COLLECTION_ID!,
} as const;

export const BUCKETS = {
  RECEIPTS: process.env.NEXT_PUBLIC_APPWRITE_RECEIPTS_BUCKET_ID!,
} as const;
