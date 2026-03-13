"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Mail, ArrowLeft } from "lucide-react";
import { sendEmailOTP, verifyEmailOTP, createAuthJWT } from "@/lib/appwrite/auth";
import { useAuthStore } from "@/store/auth.store";
import { signUpSchema, type SignUpValues, otpSchema, type OtpValues } from "@/lib/validators";
import { ID } from "appwrite";

export default function SignupPage() {
  const router = useRouter();
  const { setUserId, setProfile, setAuthenticated, setEmailVerified } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  // Step state: "form" = collect info, "otp" = verify email
  const [step, setStep] = useState<"form" | "otp">("form");
  const [signupData, setSignupData] = useState<{ name: string; email: string; password: string } | null>(null);
  const [tokenUserId, setTokenUserId] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const signupForm = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });
  const otpForm = useForm<OtpValues>({ resolver: zodResolver(otpSchema) });

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Step 1: Collect info and send OTP
  async function onSignupSubmit(data: SignUpValues) {
    try {
      // Send OTP — creates a bare Appwrite user (no password/name), sends 6-digit code
      const userId = await sendEmailOTP(ID.unique(), data.email);
      setTokenUserId(userId);
      setSignupData({ name: data.name, email: data.email, password: data.password });
      setCooldown(60);
      setStep("otp");
      toast.success("Verification code sent. Your account will be created after verification.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send verification code";
      toast.error(msg);
    }
  }

  // Resend OTP
  async function resendOTP() {
    if (!signupData || !tokenUserId) return;
    try {
      await sendEmailOTP(tokenUserId, signupData.email);
      setCooldown(60);
      toast.success("Verification code resent!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code";
      toast.error(msg);
    }
  }

  // Step 2: Verify OTP, then finalize account via API
  async function onOtpSubmit(data: OtpValues) {
    if (!tokenUserId || !signupData) return;
    try {
      // 1. Verify OTP — creates a session
      await verifyEmailOTP(tokenUserId, data.otp);

      // 2. Get JWT and call complete-signup API to set name, password, mark verified, create profile
      const jwt = await createAuthJWT();
      const res = await fetch("/api/auth/complete-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({ name: signupData.name, password: signupData.password }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Account setup failed");
      }

      const { profile } = await res.json();

      // 3. Set authenticated state
      setUserId(tokenUserId);
      setProfile(profile);
      setEmailVerified(true);
      setAuthenticated(true);

      toast.success("Account created successfully!");
      router.replace("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid code. Please try again.";
      toast.error(msg);
    }
  }

  // OTP step UI
  if (step === "otp" && signupData) {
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
                {signupData.email}
              </span>
            </p>
            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              We&apos;ll finish creating your sxpense account after this code is confirmed.
            </p>
          </div>

          <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Verification code
              </label>
              <input
                {...otpForm.register("otp")}
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                autoComplete="one-time-code"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-lg text-center tracking-[0.3em] font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
              {otpForm.formState.errors.otp && (
                <p className="mt-1.5 text-xs text-rose-500">
                  {otpForm.formState.errors.otp.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={otpForm.formState.isSubmitting}
              className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {otpForm.formState.isSubmitting && <Loader2 size={16} className="animate-spin" />}
              {otpForm.formState.isSubmitting ? "Creating account..." : "Verify & Create Account"}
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

          <p className="mt-4 text-center">
            <button
              onClick={() => setStep("form")}
              className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} />
              Back to signup
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Signup form UI (step 1)
  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-white mb-1">
            Create account
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Start tracking and splitting expenses with sxpense
          </p>
        </div>

        <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Full name
            </label>
            <input
              {...signupForm.register("name")}
              type="text"
              placeholder="Rahul Sharma"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            {signupForm.formState.errors.name && (
              <p className="mt-1.5 text-xs text-rose-500">{signupForm.formState.errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              {...signupForm.register("email")}
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            {signupForm.formState.errors.email && (
              <p className="mt-1.5 text-xs text-rose-500">{signupForm.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                {...signupForm.register("password")}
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
            {signupForm.formState.errors.password && (
              <p className="mt-1.5 text-xs text-rose-500">{signupForm.formState.errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Confirm password
            </label>
            <input
              {...signupForm.register("confirmPassword")}
              type="password"
              placeholder="Re-enter password"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            {signupForm.formState.errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-rose-500">{signupForm.formState.errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={signupForm.formState.isSubmitting}
            className="w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {signupForm.formState.isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {signupForm.formState.isSubmitting ? "Sending code..." : "Continue"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
