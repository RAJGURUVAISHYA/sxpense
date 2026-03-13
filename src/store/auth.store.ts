"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { UserProfile } from "@/lib/types";

interface PendingVerification {
  userId: string;
  email: string;
}

interface AuthState {
  userId: string | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  emailVerified: boolean;
  pendingVerification: PendingVerification | null;

  setUserId: (userId: string | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setIsLoading: (loading: boolean) => void;
  setAuthenticated: (auth: boolean) => void;
  setEmailVerified: (verified: boolean) => void;
  setPendingVerification: (data: PendingVerification | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      profile: null,
      isLoading: true,
      isAuthenticated: false,
      emailVerified: false,
      pendingVerification: null,

      setUserId: (userId) => set({ userId }),
      setProfile: (profile) => set({ profile }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setEmailVerified: (emailVerified) => set({ emailVerified }),
      setPendingVerification: (pendingVerification) => set({ pendingVerification }),
      reset: () =>
        set({ userId: null, profile: null, isAuthenticated: false, emailVerified: false, pendingVerification: null, isLoading: false }),
    }),
    {
      name: "sxpense-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userId: state.userId,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
        emailVerified: state.emailVerified,
        pendingVerification: state.pendingVerification,
      }),
    }
  )
);
