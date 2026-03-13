
require('dotenv').config({ path: '.env.local' });
const { Client, Databases, Permission, Role } = require("node-appwrite");

const serverKey = (process.env.APPWRITE_SERVER_KEY || "").replace(/["'\s;]/g, "");

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1")
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "")
  .setKey(serverKey);

const databases = new Databases(client);
const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "settivo_db";

const COLLECTIONS = {
  USERS_PROFILE: process.env.NEXT_PUBLIC_APPWRITE_USERS_PROFILE_COLLECTION_ID || "users_profile",
  GROUPS: process.env.NEXT_PUBLIC_APPWRITE_GROUPS_COLLECTION_ID || "groups",
  GROUP_MEMBERS: process.env.NEXT_PUBLIC_APPWRITE_GROUP_MEMBERS_COLLECTION_ID || "group_members",
  EXPENSES: process.env.NEXT_PUBLIC_APPWRITE_EXPENSES_COLLECTION_ID || "expenses",
  EXPENSE_PARTICIPANTS: process.env.NEXT_PUBLIC_APPWRITE_EXPENSE_PARTICIPANTS_COLLECTION_ID || "expense_participants",
  SETTLEMENTS: process.env.NEXT_PUBLIC_APPWRITE_SETTLEMENTS_COLLECTION_ID || "settlements",
  CATEGORIES: process.env.NEXT_PUBLIC_APPWRITE_CATEGORIES_COLLECTION_ID || "categories",
};

async function updatePermissions() {
  console.log("🔒 Updating collection permissions...");

  // 1. Users Profile
  // Create: Authenticated users
  // Read: Authenticated users (public profiles)
  // Update: Authenticated users (should be owner only, but needed for now)
  // Delete: Authenticated users
  try {
    console.log(`Updating ${COLLECTIONS.USERS_PROFILE}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.USERS_PROFILE,
      "Users Profile",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ users_profile updated");
  } catch (e) {
    console.error(`❌ users_profile failed: ${e.message}`);
  }

  // 2. Groups
  try {
    console.log(`Updating ${COLLECTIONS.GROUPS}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.GROUPS,
      "Groups",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ groups updated");
  } catch (e) {
    console.error(`❌ groups failed: ${e.message}`);
  }

  // 3. Group Members
  try {
    console.log(`Updating ${COLLECTIONS.GROUP_MEMBERS}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.GROUP_MEMBERS,
      "Group Members",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ group_members updated");
  } catch (e) {
    console.error(`❌ group_members failed: ${e.message}`);
  }

  // 4. Expenses
  try {
    console.log(`Updating ${COLLECTIONS.EXPENSES}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.EXPENSES,
      "Expenses",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ expenses updated");
  } catch (e) {
    console.error(`❌ expenses failed: ${e.message}`);
  }

  // 5. Expense Participants
  try {
    console.log(`Updating ${COLLECTIONS.EXPENSE_PARTICIPANTS}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.EXPENSE_PARTICIPANTS,
      "Expense Participants",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ expense_participants updated");
  } catch (e) {
    console.error(`❌ expense_participants failed: ${e.message}`);
  }

   // 6. Settlements
   try {
    console.log(`Updating ${COLLECTIONS.SETTLEMENTS}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.SETTLEMENTS,
      "Settlements",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ settlements updated");
  } catch (e) {
    console.error(`❌ settlements failed: ${e.message}`);
  }

  // 7. Categories
  try {
    console.log(`Updating ${COLLECTIONS.CATEGORIES}...`);
    await databases.updateCollection(
      DB_ID,
      COLLECTIONS.CATEGORIES,
      "Categories",
      [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]
    );
    console.log("✅ categories updated");
  } catch (e) {
    console.error(`❌ categories failed: ${e.message}`);
  }

  console.log("\n✨ Permissions update complete!");
}

updatePermissions();
