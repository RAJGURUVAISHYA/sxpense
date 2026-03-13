"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import { sendEmailOTP, verifyEmailOTP, createAuthJWT, signOut } from "@/lib/appwrite/auth";
import {
  forgotPasswordEmailSchema,
  resetPasswordSchema,
  type ForgotPasswordEmailValues,
  type ResetPasswordValues,
} from "@/lib/validators";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState<"email" | "otp">("email");
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  const emailForm = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
  });

  const resetForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function sendOTP(targetEmail: string, targetUserId: string) {
    const tid = await sendEmailOTP(targetUserId, targetEmail);
    setUserId(tid);
    setCooldown(60);
  }

  async function onEmailSubmit(data: ForgotPasswordEmailValues) {
    try {
      // Check if user exists via API
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "No account found with this email");
        return;
      }

      const { userId: uid } = await res.json();

      // Send OTP via client SDK
      await sendOTP(data.email, uid);
      setEmail(data.email);
      setStep("otp");
      toast.success("Verification code sent to your email!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send code";
      toast.error(msg);
    }
  }

  async function onResetSubmit(data: ResetPasswordValues) {
    if (!userId) return;
    try {
      // Validate OTP
      await verifyEmailOTP(userId, data.otp);

      // Get JWT from the new session
      const jwt = await createAuthJWT();

      // Reset password via API
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newPassword: data.newPassword }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Password reset failed");
      }

      // Clean up the OTP session
      try {
        await signOut();
      } catch {
        // ignore
      }

      toast.success("Password reset successfully! Please sign in.");
      router.push("/login");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid code or reset failed";
      toast.error(msg);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || !userId) return;
    try {
      await sendOTP(email, userId);
      toast.success("Verification code resent!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code";
      toast.error(msg);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 p-8 shadow-sm">
        {step === "email" ? (
          <>
            <div className="mb-8">
              <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mb-1">
                Reset password
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                Enter your email to receive a verification code
              </p>
            </div>

            <form
              onSubmit={emailForm.handleSubmit(onEmailSubmit)}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Email
                </label>
                <input
                  {...emailForm.register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
                {emailForm.formState.errors.email && (
                  <p className="mt-1.5 text-xs text-rose-500">
                    {emailForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={emailForm.formState.isSubmitting}
                className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {emailForm.formState.isSubmitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {emailForm.formState.isSubmitting
                  ? "Sending code..."
                  : "Send verification code"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Remember your password?{" "}
              <Link
                href="/login"
                className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
              >
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="mb-8">
              <button
                onClick={() => setStep("email")}
                className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 mb-4 transition"
              >
                <ArrowLeft size={14} />
                Back
              </button>
              <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mb-1">
                Enter code
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                We sent a 6-digit code to{" "}
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {email}
                </span>
              </p>
            </div>

            <form
              onSubmit={resetForm.handleSubmit(onResetSubmit)}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Verification code
                </label>
                <input
                  {...resetForm.register("otp")}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  autoComplete="one-time-code"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-lg text-center tracking-[0.3em] font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
                {resetForm.formState.errors.otp && (
                  <p className="mt-1.5 text-xs text-rose-500">
                    {resetForm.formState.errors.otp.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <input
                    {...resetForm.register("newPassword")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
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
                {resetForm.formState.errors.newPassword && (
                  <p className="mt-1.5 text-xs text-rose-500">
                    {resetForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Confirm password
                </label>
                <input
                  {...resetForm.register("confirmPassword")}
                  type="password"
                  placeholder="Re-enter password"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
                {resetForm.formState.errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-rose-500">
                    {resetForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={resetForm.formState.isSubmitting}
                className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {resetForm.formState.isSubmitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {resetForm.formState.isSubmitting
                  ? "Resetting password..."
                  : "Reset password"}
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
                  onClick={handleResend}
                  className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                >
                  Resend code
                </button>
              )}
            </div>

            <p className="mt-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Back to{" "}
              <Link
                href="/login"
                className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
