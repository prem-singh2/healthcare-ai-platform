import { Icon, type IconName } from "@/components/icons";

/** Placeholder cards shown while a list is loading. */
export function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((item) => (
        <div key={item} className="card flex animate-pulse items-center gap-4">
          <span className="h-12 w-12 rounded-2xl bg-slate-200" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-1/3 rounded bg-slate-200" />
            <span className="block h-3 w-1/2 rounded bg-slate-100" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  children,
}: {
  icon: IconName;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-rise flex flex-col items-center rounded-2xl border-2 border-dashed border-teal-200 bg-white/70 px-6 py-10 text-center text-sm text-slate-600">
      <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-indigo-100 text-teal-700">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      {children}
    </div>
  );
}
