import Link from "next/link";
import { LoginForm } from "@/app/features/auth/components/login-form";
import { AuthCard } from "@/components/auth-card";
import { DemoAccountsPanel } from "@/features/auth/components/demo-accounts-panel";

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your account."
      footer={<DemoAccountsPanel />}
    >
      <LoginForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="font-medium text-teal-700">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
