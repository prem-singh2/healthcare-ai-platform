import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { DemoAccountsPanel } from "@/features/auth/components/demo-accounts-panel";

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "search",
    title: "Find a doctor",
    text: "Browse specialists and their open times.",
  },
  {
    icon: "calendar",
    title: "Book a slot",
    text: "Pick the date and time that suit you.",
  },
  {
    icon: "bell",
    title: "Stay informed",
    text: "See when your visit is confirmed or changed.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-teal-50 via-slate-50 to-slate-50">
      <header className="page flex items-center justify-between py-4">
        <Logo />
        <Link href="/login" className="btn-secondary">
          Sign in
        </Link>
      </header>

      <main className="page flex flex-1 flex-col justify-center gap-12 pb-16">
        <div className="text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Doctor appointments, <span className="text-teal-700">made simple</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
            Find a doctor, choose an available time and manage every visit in
            one place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3">
              Create account
            </Link>
            <Link href="/login" className="btn-secondary px-6 py-3">
              I already have one
            </Link>
          </div>
        </div>

        <DemoAccountsPanel />

        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title} className="card">
              <span className="avatar">
                <Icon name={step.icon} className="h-6 w-6" />
              </span>
              <h2 className="section-title mt-4">{step.title}</h2>
              <p className="muted mt-1">{step.text}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
