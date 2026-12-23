import type {
  ApplicationsResponse,
  AuthUser,
  CandidateProfile,
  JobPosting,
  PaginationMeta,
  ResumeSummary,
} from "../types/api";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api/v1";

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: Array<{ field: string; issue: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Array<{ field: string; issue: string }>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(init.headers || {}),
    },
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      payload?.error?.code || "REQUEST_FAILED",
      payload?.error?.message || `Request failed (${res.status}).`,
      payload?.error?.details
    );
  }
  return payload as T;
}

export const api = {
  // Auth
  me: () => request<{ data: { user: AuthUser } }>("/auth/me"),
  login: (body: { email: string; password: string }) =>
    request<{ data: { user: AuthUser } }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
    confirm_password: string;
    privacy_consent: true;
  }) => request<{ data: { user: AuthUser } }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request<{ data: { loggedOut: boolean } }>("/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) =>
    request<{ data: { message: string } }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // Candidate Profile
  getMyProfile: () => request<{ data: CandidateProfile }>("/candidates/me"),
  updateMyProfile: (body: Partial<Omit<CandidateProfile, "id" | "email" | "profileCompletionPct" | "resumes">>) =>
    request<{ data: CandidateProfile }>("/candidates/me", { method: "PATCH", body: JSON.stringify(body) }),

  // Jobs
  listJobs: (params: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ data: JobPosting[]; pagination: PaginationMeta }>(`/jobs${suffix}`);
  },
  getJob: (id: string) => request<{ data: JobPosting }>(`/jobs/${encodeURIComponent(id)}`),

  // Resumes (XHR enables real upload progress bar)
  listMyResumes: () => request<{ data: ResumeSummary[] }>("/resumes/me"),
  getResumeDownloadUrl: (id: string) =>
    request<{ data: { fileName: string; downloadUrl: string; expiresIn: number } }>(
      `/resumes/${encodeURIComponent(id)}/download`
    ),
  uploadResume: (file: File, onProgress?: (pct: number) => void) =>
    new Promise<{ data: ResumeSummary }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/resumes/upload`);
      xhr.withCredentials = true;
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && onProgress) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };
      xhr.onload = () => {
        let json: any = null;
        try {
          json = JSON.parse(xhr.responseText);
        } catch {
          json = null;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(json as { data: ResumeSummary });
        } else {
          reject(
            new ApiClientError(
              xhr.status,
              json?.error?.code || "UPLOAD_FAILED",
              json?.error?.message || "Resume upload failed."
            )
          );
        }
      };
      xhr.onerror = () => reject(new ApiClientError(0, "NETWORK_ERROR", "Network error while uploading resume."));
      const formData = new FormData();
      formData.append("file", file);
      xhr.send(formData);
    }),

  // Applications
  applyToJob: (body: { jobId: string; resumeId: string }) =>
    request<{ data: { id: string; applicationStatus: string; appliedAt: string } }>("/applications", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getMyApplications: () => request<ApplicationsResponse>("/applications/me"),
};
