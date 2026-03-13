/**
 * Appwrite Database Setup Script
 *
 * Run this once to create all collections and attributes in Appwrite.
 * Usage: APPWRITE_SERVER_KEY=your_server_key node scripts/setup-appwrite.js
 *
 * Note: You need the `node-appwrite` and `dotenv` packages installed.
 */

require('dotenv').config({ path: '.env.local' });
const { Client, Databases, ID, Permission, Role, IndexType } = require("node-appwrite");

const serverKey = (process.env.APPWRITE_SERVER_KEY || "").replace(/["'\s;]/g, "");

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1")
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "")
  .setKey(serverKey);

const databases = new Databases(client);
const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "settivo_db";

async function createDatabase() {
  try {
    await databases.create(DB_ID, "Settivo DB");
    console.log("✅ Database created");
  } catch {
    console.log("⏭  Database may already exist, continuing...");
  }
}

async function createUsersProfileCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_PROFILE_COLLECTION_ID || "users_profile";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Users Profile", [
      Permission.read(Role.users()),
    ]);
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "user_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "name", 100, true),
      databases.createStringAttribute(DB_ID, COL_ID, "email", 200, true),
      databases.createStringAttribute(DB_ID, COL_ID, "avatar_url", 500, false),
      databases.createStringAttribute(DB_ID, COL_ID, "currency", 10, true, "INR"),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "created_at", true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "updated_at", true),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "user_id_idx", IndexType.Key, ["user_id"]);
    await databases.createIndex(DB_ID, COL_ID, "email_idx", IndexType.Key, ["email"]);
    console.log("✅ users_profile collection created");
  } catch (e) {
    console.error("❌ users_profile:", e);
  }
}

async function createGroupsCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_GROUPS_COLLECTION_ID || "groups";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Groups");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "name", 100, true),
      databases.createStringAttribute(DB_ID, COL_ID, "description", 500, false),
      databases.createStringAttribute(DB_ID, COL_ID, "icon_url", 500, false),
      databases.createStringAttribute(DB_ID, COL_ID, "created_by", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "group_type", 30, true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "created_at", true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "updated_at", true),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "created_by_idx", IndexType.Key, ["created_by"]);
    console.log("✅ groups collection created");
  } catch (e) {
    console.error("❌ groups:", e);
  }
}

async function createGroupMembersCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_GROUP_MEMBERS_COLLECTION_ID || "group_members";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Group Members");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "group_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "user_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "role", 20, true, "member"),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "joined_at", true),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "group_id_idx", IndexType.Key, ["group_id"]);
    await databases.createIndex(DB_ID, COL_ID, "user_id_idx", IndexType.Key, ["user_id"]);
    console.log("✅ group_members collection created");
  } catch (e) {
    console.error("❌ group_members:", e);
  }
}

async function createExpensesCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_EXPENSES_COLLECTION_ID || "expenses";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Expenses");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "type", 20, true),
      databases.createStringAttribute(DB_ID, COL_ID, "group_id", 36, false),
      databases.createStringAttribute(DB_ID, COL_ID, "created_by", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "title", 200, true),
      databases.createFloatAttribute(DB_ID, COL_ID, "amount", true),
      databases.createStringAttribute(DB_ID, COL_ID, "category", 50, true),
      databases.createStringAttribute(DB_ID, COL_ID, "paid_by_user_id", 36, true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "expense_date", true),
      databases.createStringAttribute(DB_ID, COL_ID, "note", 1000, false),
      databases.createStringAttribute(DB_ID, COL_ID, "receipt_url", 500, false),
      databases.createStringAttribute(DB_ID, COL_ID, "split_type", 20, false),
      databases.createBooleanAttribute(DB_ID, COL_ID, "is_recurring", false, false),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "created_at", true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "updated_at", true),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "type_idx", IndexType.Key, ["type"]);
    await databases.createIndex(DB_ID, COL_ID, "group_id_idx", IndexType.Key, ["group_id"]);
    await databases.createIndex(DB_ID, COL_ID, "created_by_idx", IndexType.Key, ["created_by"]);
    await databases.createIndex(DB_ID, COL_ID, "expense_date_idx", IndexType.Key, ["expense_date"]);
    await databases.createIndex(DB_ID, COL_ID, "title_search", IndexType.Fulltext, ["title"]);
    console.log("✅ expenses collection created");
  } catch (e) {
    console.error("❌ expenses:", e);
  }
}

async function createExpenseParticipantsCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_EXPENSE_PARTICIPANTS_COLLECTION_ID || "expense_participants";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Expense Participants");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "expense_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "user_id", 36, true),
      databases.createFloatAttribute(DB_ID, COL_ID, "owed_amount", true),
      databases.createFloatAttribute(DB_ID, COL_ID, "percentage", false),
      databases.createFloatAttribute(DB_ID, COL_ID, "share_units", false),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "expense_id_idx", IndexType.Key, ["expense_id"]);
    await databases.createIndex(DB_ID, COL_ID, "user_id_idx", IndexType.Key, ["user_id"]);
    console.log("✅ expense_participants collection created");
  } catch (e) {
    console.error("❌ expense_participants:", e);
  }
}

async function createSettlementsCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_SETTLEMENTS_COLLECTION_ID || "settlements";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Settlements");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "group_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "from_user_id", 36, true),
      databases.createStringAttribute(DB_ID, COL_ID, "to_user_id", 36, true),
      databases.createFloatAttribute(DB_ID, COL_ID, "amount", true),
      databases.createStringAttribute(DB_ID, COL_ID, "status", 20, true, "pending"),
      databases.createStringAttribute(DB_ID, COL_ID, "note", 500, false),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "created_at", true),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "settled_at", false),
    ];
    await Promise.all(attrs);
    await databases.createIndex(DB_ID, COL_ID, "group_id_idx", IndexType.Key, ["group_id"]);
    console.log("✅ settlements collection created");
  } catch (e) {
    console.error("❌ settlements:", e);
  }
}

async function createCategoriesCollection() {
  const COL_ID = process.env.NEXT_PUBLIC_APPWRITE_CATEGORIES_COLLECTION_ID || "categories";
  try {
    await databases.createCollection(DB_ID, COL_ID, "Categories");
    const attrs = [
      databases.createStringAttribute(DB_ID, COL_ID, "user_id", 36, false),
      databases.createStringAttribute(DB_ID, COL_ID, "name", 100, true),
      databases.createStringAttribute(DB_ID, COL_ID, "type", 20, true),
      databases.createStringAttribute(DB_ID, COL_ID, "icon", 10, false),
      databases.createDatetimeAttribute(DB_ID, COL_ID, "created_at", true),
    ];
    await Promise.all(attrs);
    console.log("✅ categories collection created");
  } catch (e) {
    console.error("❌ categories:", e);
  }
}

async function main() {
  console.log("🚀 Setting up Appwrite for Settivo...\n");
  await createDatabase();
  // Wait a moment for DB to be ready
  await new Promise((r) => setTimeout(r, 2000));
  await createUsersProfileCollection();
  await createGroupsCollection();
  await createGroupMembersCollection();
  await createExpensesCollection();
  await createExpenseParticipantsCollection();
  await createSettlementsCollection();
  await createCategoriesCollection();
  console.log("\n✨ Appwrite setup complete!");
  console.log("📝 Next steps:");
  console.log("  1. Create a Storage bucket named 'receipts' in Appwrite console");
  console.log("  2. Set bucket ID in .env.local as NEXT_PUBLIC_APPWRITE_RECEIPTS_BUCKET_ID");
  console.log("  3. Enable 'Any' read and per-user write permissions on the bucket");
}

main().catch(console.error);
