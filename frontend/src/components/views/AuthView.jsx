"use client";

import { Suspense } from "react";
import LoginForm from "@/features/auth/components/LoginForm";
import RegisterForm from "@/features/auth/components/RegisterForm";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export default function AuthView({ mode = "signin" }) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[#6E6C66]">Loading...</div>}>
      {mode === "signup" ? (
        <RegisterForm />
      ) : mode === "forgot" ? (
        <ForgotPasswordForm />
      ) : mode === "reset" ? (
        <ResetPasswordForm />
      ) : (
        <LoginForm />
      )}
    </Suspense>
  );
}
