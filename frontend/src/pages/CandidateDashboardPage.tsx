import { Calendar, ExternalLink } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api, ApiClientError } from "../lib/api";
import type { ApplicationsResponse } from "../types/api";
import { EmptyState, ErrorAlert, LoadingSkeleton } from "../components/ui/States";
import { StatusBadge } from "../components/ui/StatusBadge";

export function CandidateDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<ApplicationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getMyApplications();
      setData(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const s = data?.summary.byStage;
  const kpis = [
    { label: "Total Applications", value: data?.summary.total ?? 0 },
    { label: "Applied", value: s?.APPLIED ?? 0 },
    { label: "Under Review", value: s?.UNDER_REVIEW ?? 0 },
    { label: "Shortlisted", value: s?.SHORTLISTED ?? 0 },
    { label: "Interviews", value: (s?.INTERVIEW_SCHEDULED ?? 0) + (s?.INTERVIEW_COMPLETED ?? 0) },
    { label: "Selected", value: s?.SELECTED ?? 0 },
    { label: "Not Selected", value: s?.REJECTED ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.fullName}</h1>
          <p className="text-sm text-slate-600">Live application status and interview schedule from HireTrack.</p>
        </div>
        <Link to="/jobs" className="ht-btn-primary">Browse Open Jobs</Link>
      </div>

      {error && <ErrorAlert message={error} onRetry={load} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="ht-card p-4">
                <div className="text-xs font-medium text-slate-500">{k.label}</div>
                <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{k.value}</div>
              </div>
            ))}
          </div>

          {!data || data.data.length === 0 ? (
            <EmptyState
              title="No applications submitted yet"
              description="Discover open positions and submit your first application to track progress here."
              action={<Link to="/jobs" className="ht-btn-primary">Explore Jobs</Link>}
            />
          ) : (
            <div className="ht-card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Application History</h2>
                <span className="text-xs text-slate-500">{data.data.length} records</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Job &amp; Company</th>
                      <th className="px-5 py-3 font-semibold">Applied</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Interview</th>
                      <th className="px-5 py-3 font-semibold">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.data.map((app) => {
                      const nextInt = app.interviews.find((i) => i.interviewStatus === "SCHEDULED" || i.interviewStatus === "RESCHEDULED");
                      return (
                        <tr key={app.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <Link to={`/jobs/${app.job.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                              {app.job.jobTitle}
                            </Link>
                            <div className="text-xs text-slate-500">{app.companyName} · {app.job.location}</div>
                            <div className="font-mono text-[11px] text-slate-400 mt-0.5">Ref: {app.id.slice(0, 8)}</div>
                          </td>
                          <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <StatusBadge status={app.applicationStatus} />
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-600">
                            {nextInt ? (
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1 font-medium text-slate-800">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {nextInt.interviewDate} · {nextInt.interviewTime} ({nextInt.timezone})
                                </div>
                                {nextInt.meetingLink && (
                                  <div>
                                    <a
                                      href={nextInt.meetingLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                                    >
                                      {nextInt.interviewType} Link <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                            {new Date(app.updatedAt).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
