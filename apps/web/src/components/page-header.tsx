import { Icon, type IconName } from "@/components/icons";

export function PageHeader({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: IconName;
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="animate-rise relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-cyan-800 to-indigo-800 p-6 text-white shadow-lift sm:p-8">
      <span
        aria-hidden
        className="animate-float absolute -top-16 -right-10 h-48 w-48 rounded-full bg-white/10"
      />
      <span
        aria-hidden
        className="animate-float absolute right-32 -bottom-20 h-36 w-36 rounded-full bg-cyan-300/15 [animation-delay:-4s]"
      />

      <div className="relative flex flex-wrap items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
          <Icon name={icon} className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-teal-50">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
