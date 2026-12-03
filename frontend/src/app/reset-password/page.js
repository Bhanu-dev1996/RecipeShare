import AuthLayout from "@/layouts/AuthLayout";
import AuthView from "@/components/views/AuthView";

export default function ResetPasswordPage() {
  return (
    <AuthLayout variant="centered">
      <AuthView mode="reset" />
    </AuthLayout>
  );
}
