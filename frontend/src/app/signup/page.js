import AuthLayout from "@/layouts/AuthLayout";
import AuthView from "@/components/views/AuthView";

export default function SignUpPage() {
  return (
    <AuthLayout variant="split" bannerVariant="register">
      <AuthView mode="signup" />
    </AuthLayout>
  );
}
