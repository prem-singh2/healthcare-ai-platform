import { Logo } from "@/components/logo";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
      <Logo />
      <div className="card w-full max-w-md sm:p-8">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="page-subtitle mb-6">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
