import type { AppointmentPagination } from "@/features/appointments/appointment.types";

export function Pagination({
  pagination,
  onChange,
}: {
  pagination: AppointmentPagination;
  onChange: (page: number) => void;
}) {
  if (pagination.totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-between">
      <p className="muted">
        Page {pagination.page} of {pagination.totalPages}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!pagination.hasPreviousPage}
          onClick={() => onChange(pagination.page - 1)}
          className="btn-secondary"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={!pagination.hasNextPage}
          onClick={() => onChange(pagination.page + 1)}
          className="btn-secondary"
        >
          Next
        </button>
      </div>
    </div>
  );
}
