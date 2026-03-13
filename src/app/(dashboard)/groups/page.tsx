"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Users, ArrowRight, Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
import { getUserGroups } from "@/lib/appwrite/groups";
import { getGroupTypeById } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Group } from "@/lib/types";

export default function GroupsPage() {
  const { profile } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!profile?.user_id) return;
    async function load() {
      setIsLoading(true);
      try {
        const g = await getUserGroups(profile!.user_id);
        setGroups(g);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [profile?.user_id]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-zinc-900 dark:text-white">
            Groups
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Share and split expenses with others
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/groups/join"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
          >
            <LogIn size={15} />
            Join Group
          </Link>
          <Link
            href="/groups/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-all"
          >
            <Plus size={15} />
            New Group
          </Link>
        </div>
      </div>

      {/* Group List */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 py-20 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-4">
            <Users size={28} className="text-zinc-300" />
          </div>
          <p className="font-semibold text-zinc-700 dark:text-zinc-300">No groups yet</p>
          <p className="text-sm text-zinc-400 mt-1 mb-6 max-w-xs">
            Create a group to start splitting expenses with roommates, friends, or family.
          </p>
          <Link
            href="/groups/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium"
          >
            <Plus size={14} /> Create your first group
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {groups.map((group) => {
            const type = getGroupTypeById(group.group_type);
            return (
              <Link
                key={group.$id}
                href={`/groups/${group.$id}`}
                className="group rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 hover:shadow-md hover:border-zinc-200 dark:hover:border-zinc-700 transition-all"
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-2xl">
                    {type.icon}
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all mt-1 shrink-0"
                  />
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-white truncate">
                  {group.name}
                </h3>
                {group.description && (
                  <p className="text-sm text-zinc-400 truncate mt-0.5">{group.description}</p>
                )}
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 capitalize">
                    {type.label}
                  </span>
                  <span className="text-xs text-zinc-400">
                    Created {formatDate(group.created_at, "MMM yyyy")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
