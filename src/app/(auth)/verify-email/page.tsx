"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Mail, Loader2 } from "lucide-react";
import {
  getCurrentUserProfile,
  sendEmailOTP,
  verifyEmailOTP,
  createAuthJWT,
} from "@/lib/appwrite/auth";
import { useAuthStore } from "@/store/auth.store";
import { otpSchema, type OtpValues } from "@/lib/validators";

export default function VerifyEmailPage() {
  const router = useRouter();
  const {
    pendingVerification,
    emailVerified,
    setEmailVerified,
    setAuthenticated,
    setUserId,
    setProfile,
    setPendingVerification,
    reset,
  } = useAuthStore();

  const [cooldown, setCooldown] = useState(60);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpValues>({ resolver: zodResolver(otpSchema) });

  // Guard: redirect if no pending verification or already verified
  useEffect(() => {
    if (!pendingVerification) {
      router.replace("/login");
      return;
    }
    if (emailVerified) {
      router.replace("/dashboard");
    }
  }, [pendingVerification, emailVerified, router]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const resendOTP = useCallback(async () => {
    if (!pendingVerification) return;
    try {
      await sendEmailOTP(pendingVerification.userId, pendingVerification.email);
      setCooldown(60);
      toast.success("Verification code resent!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send code";
      toast.error(msg);
    }
  }, [pendingVerification]);

  async function onSubmit(data: OtpValues) {
    if (!pendingVerification) return;
    try {
      // 1. Verify OTP — this creates a new session (no session was active)
      await verifyEmailOTP(pendingVerification.userId, data.otp);

      // 2. Get JWT and mark email as verified via server API
      const jwt = await createAuthJWT();
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Verification failed");
      }

      // 3. Load profile and set fully authenticated state
      const profile = await getCurrentUserProfile(pendingVerification.userId);
      setUserId(pendingVerification.userId);
      setProfile(profile);
      setEmailVerified(true);
      setAuthenticated(true);
      setPendingVerification(null);

      toast.success("Email verified successfully!");
      router.replace("/dashboard");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Invalid code. Please try again.";
      toast.error(msg);
    }
  }

  function handleSignOut() {
    reset();
    router.replace("/signup");
  }

  if (!pendingVerification) {
    return (
      <div className="w-full max-w-md flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 p-8 shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <Mail size={24} className="text-emerald-500" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mb-1">
            Verify your email
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-zinc-700 dark:text-zinc-200">
              {pendingVerification.email}
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Verification code
            </label>
            <input
              {...register("otp")}
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              autoComplete="one-time-code"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-lg text-center tracking-[0.3em] font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            {errors.otp && (
              <p className="mt-1.5 text-xs text-rose-500">
                {errors.otp.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <div className="mt-6 text-center">
          {cooldown > 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Resend code in{" "}
              <span className="font-medium text-zinc-700 dark:text-zinc-200">
                {cooldown}s
              </span>
            </p>
          ) : (
            <button
              onClick={resendOTP}
              className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
            >
              Resend code
            </button>
          )}
        </div>

        <p className="mt-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Wrong email?{" "}
          <button
            onClick={handleSignOut}
            className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
          >
            Sign up again
          </button>
        </p>
      </div>
    </div>
  );
}
