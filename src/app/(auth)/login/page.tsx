"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn, getCurrentUserProfile, getCurrentUser, sendEmailOTP, signOut } from "@/lib/appwrite/auth";
import { useAuthStore } from "@/store/auth.store";
import { signInSchema, type SignInValues } from "@/lib/validators";

export default function LoginPage() {
  const router = useRouter();
  const { setUserId, setProfile, setAuthenticated, setEmailVerified, setPendingVerification } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

  async function onSubmit(data: SignInValues) {
    try {
      const session = await signIn(data.email, data.password);
      const user = await getCurrentUser();
      const verified = user?.emailVerification ?? false;

      if (!verified) {
        // Get profile while session is still active
        const profile = await getCurrentUserProfile(session.userId);
        setProfile(profile);
        setUserId(session.userId);

        // Delete session — Appwrite blocks createEmailToken while a session is active
        try {
          await signOut();
        } catch {
          // ignore
        }

        // Send OTP (no active session now)
        const tokenUserId = await sendEmailOTP(session.userId, data.email);
        setPendingVerification({ userId: tokenUserId, email: data.email });
        setAuthenticated(false);
        setEmailVerified(false);

        toast.success("Please verify your email to continue.");
        router.replace("/verify-email");
      } else {
        setUserId(session.userId);
        setEmailVerified(true);
        setAuthenticated(true);
        const profile = await getCurrentUserProfile(session.userId);
        setProfile(profile);

        toast.success("Welcome back!");
        router.replace("/dashboard");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid credentials";
      toast.error(message);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mb-1">
            Welcome back
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Sign in to your sxpense account
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full px-4 py-3 pr-11 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-rose-500">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
