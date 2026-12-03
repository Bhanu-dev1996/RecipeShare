import AuthLayout from "@/layouts/AuthLayout";
import AuthView from "@/components/views/AuthView";

export default function LoginPage() {
  return (
    <AuthLayout variant="split" bannerVariant="login">
      <AuthView mode="signin" />
    </AuthLayout>
  );
}
