export type UserRole = "ADMIN" | "RECRUITER" | "HIRING_MANAGER" | "CANDIDATE";

export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";

export type ApplicationStatus =
  | "APPLIED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "INTERVIEW_COMPLETED"
  | "SELECTED"
  | "REJECTED";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: string;
}

export interface ResumeSummary {
  id: string;
  fileName: string;
  fileType?: string;
  fileSize?: number;
  uploadedAt: string;
  applicationId?: string | null;
}

export interface CandidateProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  location: string | null;
  education: string | null;
  experience: string | null;
  skills: string[];
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  profileCompletionPct: number;
  resumes: ResumeSummary[];
}

export interface JobPosting {
  id: string;
  companyName: string;
  jobTitle: string;
  department: string;
  jobDescription: string;
  requiredSkills: string[];
  employmentType: EmploymentType;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  experienceRequired: string;
  jobStatus: "DRAFT" | "PUBLISHED" | "CLOSED";
  applicationDeadline: string | null;
  createdAt: string;
  isExpired: boolean;
  hasApplied: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface InterviewSummary {
  id: string;
  interviewDate: string;
  interviewTime: string;
  timezone: string;
  interviewType: "VIDEO" | "IN_PERSON" | "PHONE";
  meetingLink: string | null;
  interviewStatus: "SCHEDULED" | "RESCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
}

export interface CandidateApplication {
  id: string;
  companyName: string;
  applicationStatus: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  job: {
    id: string;
    jobTitle: string;
    department: string;
    location: string;
    employmentType: EmploymentType;
  };
  resume: { id: string; fileName: string; uploadedAt: string } | null;
  interviews: InterviewSummary[];
}

export interface ApplicationsResponse {
  data: CandidateApplication[];
  summary: {
    total: number;
    byStage: Record<ApplicationStatus, number>;
  };
}
