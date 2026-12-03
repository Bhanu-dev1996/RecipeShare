import AuthLayout from "@/layouts/AuthLayout";
import AuthView from "@/components/views/AuthView";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout variant="centered">
      <AuthView mode="forgot" />
    </AuthLayout>
  );
}
