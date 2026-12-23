import { ArrowLeft, Briefcase, Calendar, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiClientError } from "../lib/api";
import type { JobPosting } from "../types/api";
import { ErrorAlert, LoadingSkeleton } from "../components/ui/States";

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError("");
    api
      .getJob(id)
      .then((res) => {
        if (active) setJob(res.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiClientError ? err.message : "Could not load job details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error || !job) {
    return (
      <div className="space-y-4">
        <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Jobs
        </Link>
        <ErrorAlert message={error || "Job opening not found."} />
      </div>
    );
  }

  const salary =
    job.salaryMin !== null || job.salaryMax !== null
      ? `₹${(job.salaryMin ?? 0).toLocaleString()} – ₹${(job.salaryMax ?? 0).toLocaleString()}`
      : "Not disclosed";

  return (
    <div className="space-y-5">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <article className="ht-card p-6 lg:col-span-2 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-600">{job.companyName}</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500">{job.department}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{job.jobTitle}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-4 w-4" />
                {job.employmentType.replace("_", " ")}
              </span>
              {job.applicationDeadline && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Apply by {job.applicationDeadline}
                </span>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Job Description</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{job.jobDescription}</p>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Required Technical Skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.requiredSkills.map((s) => (
                <span key={s} className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </article>

        <aside className="ht-card p-6 h-fit space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Position Summary</h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Experience</dt>
              <dd className="font-medium text-slate-900">{job.experienceRequired}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Salary Range</dt>
              <dd className="font-medium text-slate-900">{salary}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Status</dt>
              <dd className="font-medium text-slate-900">{job.isExpired ? "Deadline Passed" : "Accepting Applications"}</dd>
            </div>
          </dl>

          <div className="border-t border-slate-200 pt-4 space-y-2">
            {job.hasApplied ? (
              <Link to="/dashboard" className="ht-btn-secondary w-full">
                Already Applied — Track Status
              </Link>
            ) : job.isExpired ? (
              <button type="button" disabled className="ht-btn-primary w-full">
                Applications Closed
              </button>
            ) : (
              <Link to={`/jobs/${job.id}/apply`} className="ht-btn-primary w-full py-2.5">
                Apply Now
              </Link>
            )}
            <p className="text-[11px] text-slate-500 text-center">
              Save Job requires a Phase 1B `saved_jobs` table (not mocked).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
