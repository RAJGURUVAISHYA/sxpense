"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, User, Palette, Shield } from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
import { updateUserProfile } from "@/lib/appwrite/auth";
import { useAuthStore } from "@/store/auth.store";
import { profileSettingsSchema, type ProfileSettingsValues } from "@/lib/validators";
import { CURRENCIES } from "@/lib/constants";
import { getInitials, getAvatarColor, cn } from "@/lib/utils";

export default function SettingsPage() {
  const { profile } = useAuth();
  const { setProfile } = useAuthStore();
  const [activeSection, setActiveSection] = useState<"profile" | "appearance" | "security">("profile");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileSettingsValues>({
    resolver: zodResolver(profileSettingsSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({ name: profile.name, currency: profile.currency });
    }
  }, [profile, reset]);

  async function onSubmit(data: ProfileSettingsValues) {
    if (!profile) return;
    try {
      const updated = await updateUserProfile(profile.$id, {
        name: data.name,
        currency: data.currency,
      });
      setProfile(updated);
      toast.success("Profile updated!");
      reset({ name: updated.name, currency: updated.currency });
    } catch {
      toast.error("Failed to update profile");
    }
  }

  const sections = [
    { key: "profile" as const, label: "Profile", icon: User },
    { key: "appearance" as const, label: "Appearance", icon: Palette },
    { key: "security" as const, label: "Security", icon: Shield },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-zinc-900 dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Manage your account and preferences
        </p>
      </div>

      <div className="flex gap-6 flex-col md:flex-row">
        {/* Sidebar */}
        <div className="md:w-44 shrink-0">
          <nav className="flex md:flex-col gap-1">
            {sections.map((s) => (
              <button
                key={s.key}
                onClick={() => setActiveSection(s.key)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left",
                  activeSection === s.key
                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                    : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-700 dark:hover:text-zinc-300"
                )}
              >
                <s.icon size={15} />
                {s.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Profile Section */}
          {activeSection === "profile" && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6">
              <h2 className="font-semibold text-zinc-900 dark:text-white mb-5">
                Profile Information
              </h2>

              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6">
                <div
                  className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-semibold",
                    profile ? getAvatarColor(profile.user_id) : "bg-zinc-400"
                  )}
                >
                  {profile ? getInitials(profile.name) : "?"}
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-white">{profile?.name}</p>
                  <p className="text-sm text-zinc-400">{profile?.email}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Full name
                  </label>
                  <input
                    {...register("name")}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Email
                  </label>
                  <input
                    value={profile?.email ?? ""}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-400 cursor-not-allowed"
                  />
                  <p className="mt-1.5 text-xs text-zinc-400">
                    Email cannot be changed here
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Default currency
                  </label>
                  <select
                    {...register("currency")}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.symbol} {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !isDirty}
                  className="w-full py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 size={15} className="animate-spin" />}
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          )}

          {/* Appearance Section */}
          {activeSection === "appearance" && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6">
              <h2 className="font-semibold text-zinc-900 dark:text-white mb-5">
                Appearance
              </h2>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "light", label: "Light", bg: "bg-white border-zinc-200", text: "text-zinc-800" },
                    { value: "dark", label: "Dark", bg: "bg-zinc-900 border-zinc-700", text: "text-white" },
                    { value: "system", label: "System", bg: "bg-gradient-to-br from-white to-zinc-900 border-zinc-300", text: "text-zinc-500" },
                  ].map((theme) => (
                    <button
                      key={theme.value}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:border-emerald-500",
                        theme.bg
                      )}
                    >
                      <div className={cn("text-sm font-medium", theme.text)}>{theme.label}</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-zinc-400 mt-3">
                  Theme switching via the system toggle or next-themes.
                </p>
              </div>
            </div>
          )}

          {/* Security Section */}
          {activeSection === "security" && (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6">
              <h2 className="font-semibold text-zinc-900 dark:text-white mb-5">
                Security
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700">
                  <p className="text-sm font-medium text-zinc-900 dark:text-white mb-1">
                    Change Password
                  </p>
                  <p className="text-xs text-zinc-400 mb-3">
                    Use the forgot password flow to reset your password securely.
                  </p>
                  <a
                    href="/forgot-password"
                    className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Reset password →
                  </a>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700">
                  <p className="text-sm font-medium text-zinc-900 dark:text-white mb-1">
                    Account ID
                  </p>
                  <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 break-all">
                    {profile?.user_id ?? "—"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-100 dark:border-rose-900">
                  <p className="text-sm font-medium text-rose-700 dark:text-rose-300 mb-1">
                    Delete Account
                  </p>
                  <p className="text-xs text-rose-600/70 dark:text-rose-400/70 mb-3">
                    This will permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  <button
                    onClick={() => toast.error("Please contact support to delete your account.")}
                    className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    Request account deletion →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
