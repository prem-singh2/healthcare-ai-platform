import Link from "next/link";
import { Logo } from "@/components/logo";
import { DemoAccountsPanel } from "@/features/auth/components/demo-accounts-panel";

const steps = [
  { title: "Find a doctor", text: "Browse specialists and their open times." },
  { title: "Book a slot", text: "Pick the date and time that suit you." },
  { title: "Stay informed", text: "See when your visit is confirmed or changed." },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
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
          {steps.map((step, index) => (
            <li key={step.title} className="card">
              <span className="avatar">{index + 1}</span>
              <h2 className="section-title mt-4">{step.title}</h2>
              <p className="muted mt-1">{step.text}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
