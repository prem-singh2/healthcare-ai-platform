import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";

const points = [
  "Book a visit in a few clicks",
  "See confirmations and changes",
  "Your account is private to you",
];

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-10">
      <Logo />

      <div className="animate-rise grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-slate-900/5 md:grid-cols-2">
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-teal-700 via-cyan-800 to-indigo-900 p-10 text-white md:flex md:flex-col md:justify-center">
          <span
            aria-hidden
            className="animate-float absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10"
          />
          <span
            aria-hidden
            className="animate-float absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-cyan-300/15 [animation-delay:-4s]"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
            <Icon name="stethoscope" className="h-9 w-9" />
          </span>
          <p className="relative mt-6 text-2xl font-semibold">
            Care that fits your day
          </p>
          <ul className="relative mt-6 space-y-3 text-sm text-teal-50">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </aside>

        <div className="p-6 sm:p-10">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 mb-6 text-slate-600">{subtitle}</p>
          {children}
        </div>
      </div>

      {footer && <div className="w-full max-w-4xl">{footer}</div>}
    </main>
  );
}
