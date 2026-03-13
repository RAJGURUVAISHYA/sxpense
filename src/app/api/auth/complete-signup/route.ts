import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";
import { createAdminClient, createSessionClient } from "@/lib/appwrite/server";

const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const USERS_PROFILE_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_PROFILE_COLLECTION_ID!;

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing or invalid authorization header" },
        { status: 401 }
      );
    }
    const jwt = authHeader.slice(7);

    const { name, password } = await request.json();
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    // Get the user from the OTP session
    const { account, databases } = createSessionClient(jwt);
    const user = await account.get();

    const { users } = createAdminClient();

    // Set name, password, and mark email as verified
    await users.updateName(user.$id, name.trim());
    await users.updatePassword(user.$id, password);
    await users.updateEmailVerification(user.$id, true);

    const now = new Date().toISOString();
    const existingProfiles = await databases.listDocuments(
      DB_ID,
      USERS_PROFILE_COLLECTION_ID,
      [Query.equal("user_id", user.$id), Query.limit(1)]
    );

    const existingProfile = existingProfiles.documents[0];
    const profile = existingProfile
      ? await databases.updateDocument(
          DB_ID,
          USERS_PROFILE_COLLECTION_ID,
          existingProfile.$id,
          {
            name: name.trim(),
            email: user.email,
            updated_at: now,
          }
        )
      : await databases.createDocument(
          DB_ID,
          USERS_PROFILE_COLLECTION_ID,
          ID.unique(),
          {
            user_id: user.$id,
            name: name.trim(),
            email: user.email,
            currency: "INR",
            created_at: now,
            updated_at: now,
          }
        );

    return NextResponse.json({
      success: true,
      profile: {
        $id: profile.$id,
        user_id: user.$id,
        name: name.trim(),
        email: user.email,
        currency: "INR",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Account setup failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
