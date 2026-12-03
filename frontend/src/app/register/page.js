import AuthLayout from "@/layouts/AuthLayout";
import AuthView from "@/components/views/AuthView";

export default function RegisterPage() {
  return (
    <AuthLayout variant="split" bannerVariant="register">
      <AuthView mode="signup" />
    </AuthLayout>
  );
}
