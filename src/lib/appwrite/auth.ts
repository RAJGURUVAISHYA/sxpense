import { ID, Models, Query } from "appwrite";
import { account, databases, DB_ID, COLLECTIONS } from "./client";
import type { UserProfile } from "@/lib/types";

async function clearCurrentSession(): Promise<void> {
  try {
    await account.deleteSession("current");
  } catch {
    // Ignore when there is no active session.
  }
}

export async function signUp(
  email: string,
  password: string,
  name: string
): Promise<Models.User<Models.Preferences>> {
  const user = await account.create(ID.unique(), email, password, name);
  
  // Ensure no active session exists before creating a new one
  await clearCurrentSession();

  // Create email session
  await account.createEmailPasswordSession(email, password);
  // Create user profile
  await databases.createDocument(DB_ID, COLLECTIONS.USERS_PROFILE, ID.unique(), {
    user_id: user.$id,
    name,
    email,
    currency: "INR",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  return user;
}

export async function signIn(
  email: string,
  password: string
): Promise<Models.Session> {
  // Ensure no active session exists before creating a new one
  await clearCurrentSession();
  return account.createEmailPasswordSession(email, password);
}

export async function signOut(): Promise<void> {
  await account.deleteSession("current");
}

export async function getCurrentUser(): Promise<Models.User<Models.Preferences> | null> {
  try {
    return await account.get();
  } catch {
    return null;
  }
}

export async function getCurrentUserProfile(userId?: string): Promise<UserProfile | null> {
  try {
    const uid = userId ?? (await account.get()).$id;
    const result = await databases.listDocuments(DB_ID, COLLECTIONS.USERS_PROFILE, [
      Query.equal("user_id", uid),
    ]);
    if (result.documents.length === 0) return null;
    return result.documents[0] as unknown as UserProfile;
  } catch {
    return null;
  }
}

// ─── Email OTP ───────────────────────────────────────────────────────────────

export async function sendEmailOTP(
  userId: string,
  email: string
): Promise<string> {
  // Appwrite only allows the email-token flow while signed out.
  await clearCurrentSession();
  const token = await account.createEmailToken(userId, email);
  return token.userId;
}

export async function verifyEmailOTP(
  userId: string,
  secret: string
): Promise<Models.Session> {
  // Creating a token session fails if an older session is still active.
  await clearCurrentSession();
  return account.createSession(userId, secret);
}

export async function createAuthJWT(): Promise<string> {
  const jwt = await account.createJWT();
  return jwt.jwt;
}

export async function updateUserProfile(
  profileId: string,
  data: Partial<Pick<UserProfile, "name" | "avatar_url" | "currency">>
): Promise<UserProfile> {
  const doc = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.USERS_PROFILE,
    profileId,
    { ...data, updated_at: new Date().toISOString() }
  );
  return doc as unknown as UserProfile;
}
