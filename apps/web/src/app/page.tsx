import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { DemoAccountsPanel } from "@/features/auth/components/demo-accounts-panel";

const steps: { icon: IconName; title: string; text: string; color: string }[] = [
  {
    icon: "search",
    title: "Find a doctor",
    text: "Browse specialists and their open times.",
    color: "from-teal-400 to-cyan-600",
  },
  {
    icon: "calendar",
    title: "Book a slot",
    text: "Pick the date and time that suit you.",
    color: "from-indigo-400 to-violet-600",
  },
  {
    icon: "bell",
    title: "Stay informed",
    text: "See when your visit is confirmed or changed.",
    color: "from-amber-400 to-orange-600",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="page flex items-center justify-between py-4">
        <Logo />
        <Link href="/login" className="btn-secondary">
          <Icon name="user" />
          Sign in
        </Link>
      </header>

      <main className="page flex flex-1 flex-col gap-12 pt-2 pb-16">
        <section className="animate-rise relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-cyan-800 to-indigo-900 px-6 py-14 text-center text-white shadow-lift sm:py-20">
          <span
            aria-hidden
            className="animate-float absolute -top-24 -left-16 h-72 w-72 rounded-full bg-teal-300/20 blur-2xl"
          />
          <span
            aria-hidden
            className="animate-float absolute -right-20 -bottom-28 h-80 w-80 rounded-full bg-indigo-300/25 blur-2xl [animation-delay:-4s]"
          />

          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm ring-1 ring-white/25">
              <Icon name="shield" />
              Your health, on your schedule
            </p>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
              Doctor appointments,
              <span className="block bg-gradient-to-r from-teal-200 to-sky-200 bg-clip-text text-transparent">
                made simple
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-teal-50">
              Find a doctor, choose an available time and manage every visit in
              one place.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="btn bg-white px-6 py-3 text-teal-900 shadow-xl"
              >
                Create account
                <Icon name="arrow" />
              </Link>
              <Link
                href="/login"
                className="btn border-white/40 bg-white/10 px-6 py-3 text-white hover:bg-white/20"
              >
                I already have one
              </Link>
            </div>
          </div>
        </section>

        <ol className="stagger grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title} className="card card-link group">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${step.color}`}
              >
                <Icon name={step.icon} className="h-6 w-6" />
              </span>
              <h2 className="section-title mt-4">{step.title}</h2>
              <p className="muted mt-1">{step.text}</p>
            </li>
          ))}
        </ol>

        <DemoAccountsPanel />
      </main>
    </div>
  );
}
