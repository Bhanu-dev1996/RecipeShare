"use client";

import { useAppStore } from "@/features/store/AppStoreContext";
import { authService } from "@/features/auth/services/authService";

export function useAuth() {
  const {
    authSession,
    isAuthenticated,
    authResolved,
    activeUser,
    supabaseConfigured,
    signInWithSupabase,
    signUpWithSupabase,
    resetPasswordWithSupabase,
    signOut,
    completeLiveSession,
  } = useAppStore();

  return {
    authSession,
    isAuthenticated,
    authResolved,
    activeUser,
    supabaseConfigured,
    signInWithSupabase,
    signUpWithSupabase,
    resetPasswordWithSupabase,
    signOut,
    completeLiveSession,
    authService,
  };
}
