"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { getCurrentUser, getCurrentUserProfile } from "@/lib/appwrite/auth";
import { client } from "@/lib/appwrite/client";
import { useAuthStore } from "@/store/auth.store";
import type { UserProfile } from "@/lib/types";

interface AuthContextValue {
  userId: string | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  emailVerified: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  userId: null,
  profile: null,
  isLoading: true,
  isAuthenticated: false,
  emailVerified: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setUserId, setProfile, setIsLoading, setAuthenticated, setEmailVerified, isAuthenticated, userId } =
    useAuthStore();

  useEffect(() => {
    client.ping().then(() => {
      console.log("Appwrite connection verified successfully");
    }).catch((error) => {
      console.error("Appwrite connection failed:", error);
    });
  }, []);

  useEffect(() => {
    async function loadUser() {
      setIsLoading(true);
      try {
        const user = await getCurrentUser();
        if (user) {
          setUserId(user.$id);
          setAuthenticated(true);
          setEmailVerified(user.emailVerification);
          const profile = await getCurrentUserProfile(user.$id);
          setProfile(profile);
        } else {
          setUserId(null);
          setProfile(null);
          setAuthenticated(false);
          setEmailVerified(false);
        }
      } catch {
        setUserId(null);
        setProfile(null);
        setAuthenticated(false);
        setEmailVerified(false);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const state = useAuthStore();

  return (
    <AuthContext.Provider
      value={{
        userId: state.userId,
        profile: state.profile,
        isLoading: state.isLoading,
        isAuthenticated: state.isAuthenticated,
        emailVerified: state.emailVerified,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
