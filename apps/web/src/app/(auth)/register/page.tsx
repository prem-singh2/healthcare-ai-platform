import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Register as a patient to get started."
    >
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-teal-700">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
