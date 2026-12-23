import { CheckCircle2, Upload } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiClientError } from "../lib/api";
import type { CandidateProfile, JobPosting } from "../types/api";
import { ErrorAlert, LoadingSkeleton } from "../components/ui/States";

export function ApplyJobPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetterNote, setCoverLetterNote] = useState("");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(true);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ id: string; status: string; appliedAt: string } | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    Promise.all([api.getJob(id), api.getMyProfile()])
      .then(([jobRes, profRes]) => {
        if (!active) return;
        setJob(jobRes.data);
        setProfile(profRes.data);
        if (profRes.data.resumes[0]) setSelectedResumeId(profRes.data.resumes[0].id);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiClientError ? err.message : "Could not load application form.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Only PDF and DOCX files are accepted.");
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError("File must be between 1 byte and 5 MB.");
      return;
    }
    setUploadPct(0);
    try {
      const uploaded = await api.uploadResume(file, setUploadPct);
      setProfile((prev) => (prev ? { ...prev, resumes: [uploaded.data, ...prev.resumes] } : prev));
      setSelectedResumeId(uploaded.data.id);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Resume upload failed.");
    } finally {
      setUploadPct(null);
      e.target.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!job || !selectedResumeId) {
      setError("Please upload or select a resume before submitting.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await api.applyToJob({ jobId: job.id, resumeId: selectedResumeId });
      setReceipt({ id: res.data.id, status: res.data.applicationStatus, appliedAt: res.data.appliedAt });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!job || !profile) return <ErrorAlert message={error || "Job or profile unavailable."} />;

  if (receipt) {
    return (
      <div className="mx-auto max-w-xl ht-card p-8 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
        <h1 className="text-2xl font-bold text-slate-900">Application Submitted!</h1>
        <p className="text-sm text-slate-600">
          Your application for <strong>{job.jobTitle}</strong> has been saved to HireTrack.
        </p>
        <div className="rounded-md bg-slate-50 border border-slate-200 p-4 text-left text-sm space-y-1.5">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Reference ID</span>
            <span className="font-mono text-xs text-slate-900 break-all">{receipt.id}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Status</span>
            <span className="font-semibold text-sky-700">{receipt.status}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Submitted</span>
            <span>{new Date(receipt.appliedAt).toLocaleString()}</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/jobs" className="ht-btn-secondary">Browse More Jobs</Link>
          <Link to="/dashboard" className="ht-btn-primary">Track Application</Link>
        </div>
      </div>
    );
  }

  const chosenResume = profile.resumes.find((r) => r.id === selectedResumeId);

  return (
    <div className="mx-auto max-w-2xl ht-card p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Apply for {job.jobTitle}</h1>
        <p className="text-sm text-slate-600">{job.companyName} · {job.location}</p>
      </div>

      {job.isExpired || job.hasApplied ? (
        <ErrorAlert
          message={
            job.hasApplied
              ? "You have already submitted an application for this position."
              : "This job opening is past its application deadline."
          }
        />
      ) : null}
      {error && <ErrorAlert message={error} />}

      <div className="flex items-center gap-2 text-xs font-medium">
        {([1, 2, 3] as const).map((n) => (
          <div
            key={n}
            className={`flex-1 rounded-md px-3 py-2 text-center ${
              step === n ? "bg-brand-50 text-brand-700 border border-brand-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {n === 1 ? "1. Details" : n === 2 ? "2. Resume" : "3. Review"}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <dl className="grid sm:grid-cols-2 gap-3 rounded-md bg-slate-50 border border-slate-200 p-4 text-sm">
            <div><dt className="text-xs text-slate-500">Full Name</dt><dd className="font-medium">{profile.fullName}</dd></div>
            <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium">{profile.email}</dd></div>
            <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium">{profile.phone || "—"}</dd></div>
            <div><dt className="text-xs text-slate-500">Skills</dt><dd className="font-medium">{profile.skills.join(", ") || "—"}</dd></div>
          </dl>
          <p className="text-xs text-slate-500">
            Need to update your education, experience, or skills?{" "}
            <Link to="/profile" className="font-medium text-brand-700 hover:underline">Edit Profile</Link>
          </p>
          <div className="flex justify-between">
            <Link to={`/jobs/${job.id}`} className="ht-btn-secondary">Cancel</Link>
            <button type="button" onClick={() => setStep(2)} className="ht-btn-primary">Continue →</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="ht-label">Select or Upload Resume (PDF / DOCX, max 5 MB) *</label>
            {profile.resumes.length > 0 && (
              <select
                className="ht-input mb-3"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
              >
                {profile.resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.fileName}</option>
                ))}
              </select>
            )}
            <label className="block rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center cursor-pointer hover:border-brand-700">
              <Upload className="mx-auto h-5 w-5 text-slate-500" />
              <span className="mt-1 block text-xs font-medium text-slate-700">Upload a new resume</span>
              <input type="file" accept=".pdf,.docx" className="sr-only" onChange={handleUpload} />
            </label>
            {uploadPct !== null && (
              <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-brand-700" style={{ width: `${uploadPct}%` }} />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="coverLetter" className="ht-label">
              Cover Letter Note <span className="text-xs text-slate-400">(Pending Phase 1B `cover_note` DB column)</span>
            </label>
            <textarea
              id="coverLetter"
              className="ht-input min-h-[84px]"
              value={coverLetterNote}
              onChange={(e) => setCoverLetterNote(e.target.value)}
              placeholder="Optional note (persistence pending Phase 1B migration)"
            />
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(1)} className="ht-btn-secondary">← Back</button>
            <button
              type="button"
              onClick={() => {
                if (!selectedResumeId) return setError("Please upload a resume to continue.");
                setError("");
                setStep(3);
              }}
              className="ht-btn-primary"
            >
              Review →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="rounded-md bg-slate-50 border border-slate-200 p-4 text-sm space-y-2">
            <div className="flex justify-between"><span className="text-slate-500">Role</span><strong>{job.jobTitle}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Applicant</span><strong>{profile.fullName}</strong></div>
            <div className="flex justify-between"><span className="text-slate-500">Resume</span><strong>{chosenResume?.fileName || "None"}</strong></div>
          </div>
          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(2)} className="ht-btn-secondary">← Edit</button>
            <button
              type="button"
              disabled={submitting || job.isExpired || job.hasApplied || !selectedResumeId}
              onClick={handleSubmit}
              className="ht-btn-primary"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
