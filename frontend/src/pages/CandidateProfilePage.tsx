import { Download, Upload } from "lucide-react";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { api, ApiClientError } from "../lib/api";
import type { CandidateProfile } from "../types/api";
import { ErrorAlert, LoadingSkeleton, SuccessAlert } from "../components/ui/States";

export function CandidateProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  // Resume upload state
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadErr, setUploadErr] = useState("");
  const [uploadOk, setUploadOk] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getMyProfile();
      const p = res.data;
      setProfile(p);
      setFullName(p.fullName);
      setPhone(p.phone || "");
      setLocation(p.location || "");
      setDateOfBirth(p.dateOfBirth || "");
      setEducation(p.education || "");
      setExperience(p.experience || "");
      setSkillsInput((p.skills || []).join(", "));
      setLinkedinUrl(p.linkedinUrl || "");
      setPortfolioUrl(p.portfolioUrl || "");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.updateMyProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        dateOfBirth: dateOfBirth || null,
        location: location.trim() || null,
        education: education.trim() || null,
        experience: experience.trim() || null,
        skills,
        linkedinUrl: linkedinUrl.trim() || null,
        portfolioUrl: portfolioUrl.trim() || null,
      });
      setProfile((prev) => (prev ? { ...prev, ...res.data } : res.data));
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleResumeChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr("");
    setUploadOk("");
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setUploadErr("Only PDF and DOCX files are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setUploadErr("File must be between 1 byte and 5 MB.");
      e.target.value = "";
      return;
    }
    setUploadPct(0);
    try {
      await api.uploadResume(file, (pct) => setUploadPct(pct));
      setUploadOk(`Uploaded "${file.name}" securely.`);
      await load();
    } catch (err) {
      setUploadErr(err instanceof ApiClientError ? err.message : "Resume upload failed.");
    } finally {
      setUploadPct(null);
      e.target.value = "";
    }
  };

  const handleDownload = async (resumeId: string) => {
    setUploadErr("");
    try {
      const res = await api.getResumeDownloadUrl(resumeId);
      window.open(res.data.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setUploadErr(err instanceof ApiClientError ? err.message : "Unable to generate download link.");
    }
  };

  if (loading) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile &amp; Resume</h1>
          <p className="text-sm text-slate-600">Keep your details up to date for faster applications.</p>
        </div>
        {profile && (
          <div className="ht-card px-4 py-2.5 flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600">Profile Completion</span>
            <div className="w-28 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-accent-600 transition-all" style={{ width: `${profile.profileCompletionPct}%` }} />
            </div>
            <span className="text-sm font-bold text-slate-900 tabular-nums">{profile.profileCompletionPct}%</span>
          </div>
        )}
      </div>

      {error && <ErrorAlert message={error} onRetry={load} />}
      {success && <SuccessAlert message={success} />}

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="ht-card p-6 lg:col-span-2 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Personal &amp; Professional Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pName" className="ht-label">Full Name *</label>
              <input id="pName" className="ht-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="pEmail" className="ht-label">Email Address</label>
              <input id="pEmail" className="ht-input bg-slate-50" value={profile?.email || ""} disabled />
            </div>
            <div>
              <label htmlFor="pPhone" className="ht-label">Phone Number</label>
              <input id="pPhone" className="ht-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pLoc" className="ht-label">Location</label>
              <input id="pLoc" className="ht-input" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pDob" className="ht-label">Date of Birth (Optional)</label>
              <input id="pDob" type="date" className="ht-input" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pSkills" className="ht-label">Technical Skills (comma-separated)</label>
              <input
                id="pSkills"
                className="ht-input"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="React, TypeScript, PostgreSQL"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pEdu" className="ht-label">Educational Qualifications</label>
            <textarea id="pEdu" className="ht-input min-h-[84px]" value={education} onChange={(e) => setEducation(e.target.value)} />
          </div>
          <div>
            <label htmlFor="pExp" className="ht-label">Work Experience &amp; Summary</label>
            <textarea id="pExp" className="ht-input min-h-[100px]" value={experience} onChange={(e) => setExperience(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pLi" className="ht-label">LinkedIn URL (https://)</label>
              <input id="pLi" className="ht-input" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label htmlFor="pPort" className="ht-label">Portfolio URL (https://)</label>
              <input id="pPort" className="ht-input" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
            <strong>Pending Phase 1B Schema:</strong> Profile photo upload &amp; structured certifications table are scheduled for the next DB migration (`docs/database/MIGRATION_PLAN.md`) and intentionally not mocked here.
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="ht-btn-primary">
              {saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>

        <section className="ht-card p-6 h-fit space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Resume Management</h2>
          {uploadErr && <ErrorAlert message={uploadErr} />}
          {uploadOk && <SuccessAlert message={uploadOk} />}

          <label className="block rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center cursor-pointer hover:border-brand-700 hover:bg-brand-50 transition">
            <Upload className="mx-auto h-6 w-6 text-slate-500" />
            <span className="mt-2 block text-sm font-medium text-slate-800">Upload PDF or DOCX</span>
            <span className="mt-1 block text-xs text-slate-500">Max 5 MB · Stored privately (signed downloads only)</span>
            <input type="file" accept=".pdf,.docx" className="sr-only" onChange={handleResumeChange} disabled={uploadPct !== null} />
          </label>

          {uploadPct !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Uploading securely...</span>
                <span>{uploadPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-brand-700 transition-all" style={{ width: `${uploadPct}%` }} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            {profile?.resumes.length ? (
              profile.resumes.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-900">{r.fileName}</div>
                    <div className="text-xs text-slate-500">
                      {r.fileSize ? `${Math.round(r.fileSize / 1024)} KB · ` : ""}
                      {new Date(r.uploadedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload(r.id)}
                    className="ht-btn-secondary py-1.5 px-2.5 text-xs shrink-0"
                    title="Secure signed download"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">No resumes uploaded yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
