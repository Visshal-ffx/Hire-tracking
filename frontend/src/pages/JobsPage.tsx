import { Briefcase, MapPin, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiClientError } from "../lib/api";
import type { JobPosting, PaginationMeta } from "../types/api";
import { EmptyState, ErrorAlert, LoadingSkeleton } from "../components/ui/States";

function formatSalary(min: number | null, max: number | null) {
  if (min === null && max === null) return null;
  if (min !== null && max !== null) return `₹${min.toLocaleString()} – ₹${max.toLocaleString()}`;
  return min !== null ? `From ₹${min.toLocaleString()}` : `Up to ₹${max?.toLocaleString()}`;
}

export function JobsPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [experience, setExperience] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.listJobs({ q, location, employmentType, experience, salaryMin, sort, page, limit: 12 });
      setJobs(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to load job openings.");
    } finally {
      setLoading(false);
    }
  }, [q, location, employmentType, experience, salaryMin, sort, page]);

  useEffect(() => {
    const t = setTimeout(() => void loadJobs(), 250);
    return () => clearTimeout(t);
  }, [loadJobs]);

  const resetFilters = () => {
    setQ("");
    setLocation("");
    setEmploymentType("");
    setExperience("");
    setSalaryMin("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Open Positions</h1>
        <p className="text-sm text-slate-600">Browse live published roles fetched directly from HireTrack.</p>
      </div>

      <div className="ht-card p-4 grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="ht-input pl-9"
            placeholder="Search title, skill, or keyword..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <input
          className="ht-input"
          placeholder="Location"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="ht-input"
          value={employmentType}
          onChange={(e) => {
            setEmploymentType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Job Types</option>
          <option value="FULL_TIME">Full-Time</option>
          <option value="PART_TIME">Part-Time</option>
          <option value="CONTRACT">Contract</option>
          <option value="INTERNSHIP">Internship</option>
        </select>
        <input
          className="ht-input"
          placeholder="Experience (e.g. 2 yrs)"
          value={experience}
          onChange={(e) => {
            setExperience(e.target.value);
            setPage(1);
          }}
        />
        <select className="ht-input" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Latest Postings</option>
          <option value="deadline">Closing Soon</option>
        </select>
        <input
          type="number"
          min={0}
          className="ht-input sm:col-span-2 lg:col-span-2"
          placeholder="Minimum Salary (optional)"
          value={salaryMin}
          onChange={(e) => {
            setSalaryMin(e.target.value);
            setPage(1);
          }}
        />
        <div className="flex items-center justify-between lg:col-span-4 text-xs text-slate-600">
          <span>
            Showing <strong>{jobs.length}</strong> of <strong>{pagination.total}</strong> openings
          </span>
          <button type="button" onClick={resetFilters} className="font-medium text-brand-700 hover:underline">
            Reset Filters
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadJobs} />}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No open roles match your search"
          description="Try clearing filters or checking back later for newly published opportunities."
          action={
            <button type="button" onClick={resetFilters} className="ht-btn-secondary">
              Clear Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => {
              const salary = formatSalary(job.salaryMin, job.salaryMax);
              return (
                <article key={job.id} className="ht-card p-5 flex flex-col justify-between hover:border-brand-700 transition">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-slate-500">{job.companyName}</span>
                      {job.hasApplied ? (
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                          Applied
                        </span>
                      ) : job.isExpired ? (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                          Closed
                        </span>
                      ) : (
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                          Open
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{job.jobTitle}</h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" />
                        {job.employmentType.replace("_", " ")}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requiredSkills.slice(0, 4).map((skill) => (
                        <span key={skill} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Exp: {job.experienceRequired}</span>
                      <span>{salary || "Salary undisclosed"}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                      <Link to={`/jobs/${job.id}`} className="font-semibold text-brand-700 hover:underline">
                        View Details →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-sm text-slate-600">
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="ht-btn-secondary py-1.5 px-3"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="ht-btn-secondary py-1.5 px-3"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
