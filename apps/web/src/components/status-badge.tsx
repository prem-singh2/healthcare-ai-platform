import type { AppointmentStatus } from "@/features/appointments/appointment.types";

const styles: Record<AppointmentStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-300 before:bg-amber-500",
  CONFIRMED:
    "bg-emerald-50 text-emerald-800 ring-emerald-300 before:bg-emerald-500",
  COMPLETED: "bg-sky-50 text-sky-800 ring-sky-300 before:bg-sky-500",
  CANCELLED: "bg-slate-100 text-slate-700 ring-slate-300 before:bg-slate-500",
  REJECTED: "bg-rose-50 text-rose-800 ring-rose-300 before:bg-rose-500",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset before:h-1.5 before:w-1.5 before:rounded-full ${styles[status]}`}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
