import type { ApplicationStatus } from "../../types/api";

const STATUS_MAP: Record<ApplicationStatus, { label: string; className: string }> = {
  APPLIED: { label: "Applied", className: "bg-sky-50 text-sky-700" },
  UNDER_REVIEW: { label: "Under Review", className: "bg-amber-50 text-amber-700" },
  SHORTLISTED: { label: "Shortlisted", className: "bg-blue-50 text-blue-700" },
  INTERVIEW_SCHEDULED: { label: "Interview Scheduled", className: "bg-amber-50 text-amber-700" },
  INTERVIEW_COMPLETED: { label: "Interview Completed", className: "bg-teal-50 text-teal-700" },
  SELECTED: { label: "Selected", className: "bg-green-50 text-green-700" },
  REJECTED: { label: "Not Selected", className: "bg-red-50 text-red-700" },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.APPLIED;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}
