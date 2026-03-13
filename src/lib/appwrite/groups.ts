import { ID, Query } from "appwrite";
import { databases, DB_ID, COLLECTIONS } from "./client";
import type { Group, GroupMember, CreateGroupInput, MemberRole, MemberStatus } from "@/lib/types";

export async function createGroup(
  userId: string,
  input: CreateGroupInput
): Promise<Group> {
  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.GROUPS,
    ID.unique(),
    {
      name: input.name,
      description: input.description ?? null,
      password: input.password,
      created_by: userId,
      group_type: input.group_type,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  );

  const group = doc as unknown as Group;

  // Add creator as admin member (auto-approved)
  await addGroupMember(group.$id, userId, "admin", "approved");

  return group;
}

export async function getGroupById(groupId: string): Promise<Group> {
  const doc = await databases.getDocument(DB_ID, COLLECTIONS.GROUPS, groupId);
  return doc as unknown as Group;
}

export async function getUserGroups(userId: string): Promise<Group[]> {
  // Get approved memberships only
  const memberships = await databases.listDocuments(DB_ID, COLLECTIONS.GROUP_MEMBERS, [
    Query.equal("user_id", userId),
    Query.equal("status", "approved"),
  ]);

  if (memberships.total === 0) return [];

  const groupIds = (memberships.documents as unknown as GroupMember[]).map((m) => m.group_id);
  const groups = await databases.listDocuments(DB_ID, COLLECTIONS.GROUPS, [
    Query.equal("$id", groupIds),
    Query.orderDesc("created_at"),
  ]);

  return groups.documents as unknown as Group[];
}

export async function updateGroup(
  groupId: string,
  data: Partial<Pick<Group, "name" | "description" | "group_type" | "password">>
): Promise<Group> {
  const doc = await databases.updateDocument(DB_ID, COLLECTIONS.GROUPS, groupId, {
    ...data,
    updated_at: new Date().toISOString(),
  });
  return doc as unknown as Group;
}

export async function deleteGroup(groupId: string): Promise<void> {
  // Also delete memberships
  const members = await getGroupMembers(groupId);
  for (const m of members) {
    await databases.deleteDocument(DB_ID, COLLECTIONS.GROUP_MEMBERS, m.$id);
  }
  await databases.deleteDocument(DB_ID, COLLECTIONS.GROUPS, groupId);
}

// ─── Group Members ────────────────────────────────────────────────────────────

export async function addGroupMember(
  groupId: string,
  userId: string,
  role: MemberRole = "member",
  status: MemberStatus = "pending"
): Promise<GroupMember> {
  // Check for duplicate membership (any status)
  const existing = await databases.listDocuments(DB_ID, COLLECTIONS.GROUP_MEMBERS, [
    Query.equal("group_id", groupId),
    Query.equal("user_id", userId),
  ]);
  if (existing.total > 0) {
    const member = existing.documents[0] as unknown as GroupMember;
    if (member.status === "pending") {
      throw new Error("You already have a pending join request for this group");
    }
    throw new Error("You are already a member of this group");
  }

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.GROUP_MEMBERS,
    ID.unique(),
    {
      group_id: groupId,
      user_id: userId,
      role,
      status,
      joined_at: new Date().toISOString(),
    }
  );

  return doc as unknown as GroupMember;
}

/** Get approved members only */
export async function getGroupMembers(groupId: string): Promise<GroupMember[]> {
  const result = await databases.listDocuments(DB_ID, COLLECTIONS.GROUP_MEMBERS, [
    Query.equal("group_id", groupId),
    Query.equal("status", "approved"),
  ]);
  return result.documents as unknown as GroupMember[];
}

/** Get pending join requests */
export async function getPendingMembers(groupId: string): Promise<GroupMember[]> {
  const result = await databases.listDocuments(DB_ID, COLLECTIONS.GROUP_MEMBERS, [
    Query.equal("group_id", groupId),
    Query.equal("status", "pending"),
  ]);
  return result.documents as unknown as GroupMember[];
}

/** Approve a pending member */
export async function approveMember(membershipId: string): Promise<GroupMember> {
  const doc = await databases.updateDocument(DB_ID, COLLECTIONS.GROUP_MEMBERS, membershipId, {
    status: "approved",
  });
  return doc as unknown as GroupMember;
}

/** Reject / remove a member */
export async function removeGroupMember(membershipId: string): Promise<void> {
  await databases.deleteDocument(DB_ID, COLLECTIONS.GROUP_MEMBERS, membershipId);
}

export async function isGroupMember(groupId: string, userId: string): Promise<boolean> {
  const result = await databases.listDocuments(DB_ID, COLLECTIONS.GROUP_MEMBERS, [
    Query.equal("group_id", groupId),
    Query.equal("user_id", userId),
    Query.equal("status", "approved"),
  ]);
  return result.total > 0;
}

/** Request to join a group with group ID and password */
export async function requestJoinGroup(
  groupId: string,
  password: string,
  userId: string
): Promise<GroupMember> {
  // Get group and verify password
  const group = await getGroupById(groupId);
  if (group.password !== password) {
    throw new Error("Incorrect group password");
  }

  // Create pending membership
  return addGroupMember(groupId, userId, "member", "pending");
}
