/* ==========================================================================
   HireTrack – Task 03 Clickable Interactive Prototype (Synthetic Data ONLY)
   Covers all 9 required screens + exact 7 SRS pipeline stages (DEC-04).
   Zero production backend calls; temporary alternative pending Figma auth.
   ========================================================================== */
(function () {
  "use strict";

  const STAGES = [
    { key: "APPLIED", label: "Applied (New)", candidateLabel: "Application Submitted", badge: "badge-info", bar: "#0369A1" },
    { key: "UNDER_REVIEW", label: "Under Review", candidateLabel: "Under Review", badge: "badge-warning", bar: "#B45309" },
    { key: "SHORTLISTED", label: "Shortlisted", candidateLabel: "Shortlisted", badge: "badge-info", bar: "#1D4ED8" },
    { key: "INTERVIEW_SCHEDULED", label: "Interview Scheduled", candidateLabel: "Interview Scheduled", badge: "badge-warning", bar: "#D97706" },
    { key: "INTERVIEW_COMPLETED", label: "Interview Completed", candidateLabel: "Interview Completed", badge: "badge-accent", bar: "#0F766E" },
    { key: "SELECTED", label: "Selected", candidateLabel: "Selected", badge: "badge-success", bar: "#15803D" },
    { key: "REJECTED", label: "Rejected", candidateLabel: "Not Selected", badge: "badge-danger", bar: "#B91C1C" }
  ];

  const REJECTION_CODES = [
    "ELIGIBILITY_MISMATCH",
    "SKILL_GAP",
    "EXPERIENCE_MISMATCH",
    "INTERVIEW_PERFORMANCE",
    "ROLE_CLOSED_OR_FILLED",
    "NO_SHOW",
    "OTHER"
  ];

  const SCREENS = [
    { id: "login", label: "01 Login" },
    { id: "register", label: "02 Register" },
    { id: "cand-dash", label: "03 Cand. Dash" },
    { id: "jobs", label: "04 Jobs" },
    { id: "job-detail", label: "05 Job Detail" },
    { id: "apply", label: "06 Apply" },
    { id: "rec-dash", label: "07 Rec. Dash" },
    { id: "pipeline", label: "08 Pipeline" },
    { id: "interviews", label: "09 Interviews" }
  ];

  const state = {
    screen: "login",
    role: "CANDIDATE",
    viewport: "vp-1440",
    uiState: "default",
    selectedJobId: "job-1",
    savedJobs: new Set(["job-2"]),
    recentlyViewed: ["job-1", "job-3"],
    jobFilters: { q: "", location: "", type: "", exp: "", dept: "", sort: "newest" },
    pipeFilters: { q: "", jobId: "", stage: "", view: "board" },
    interviewView: "list",
    applyStep: 1,
    applyDraft: { resumeName: "Priya_Sharma_Resume.pdf", coverLetter: "", notice: "30 days", portfolio: "https://portfolio.example.com/priya" },
    applySubmittedRef: null,
    selectedAppId: null,
    modal: null,
    drawerOpen: false,
    mobileMenuOpen: false,
    notifications: [
      { id: "n1", title: "Interview Scheduled", msg: "Technical Round 1 for Senior Backend Engineer on Dec 28, 10:30 AM IST.", time: "2h ago", unread: true },
      { id: "n2", title: "Application Status Updated", msg: "Your application for Product Designer moved to Under Review.", time: "1d ago", unread: true },
      { id: "n3", title: "Application Received", msg: "We received your application for Frontend Engineer (HT-JOB-0001).", time: "3d ago", unread: false }
    ],
    jobs: [
      { id: "job-1", code: "HT-JOB-0001", title: "Senior Backend Engineer", dept: "Engineering", location: "Bengaluru", mode: "Hybrid", type: "Full-Time", exp: "3–5 yrs", salary: "₹18L – ₹26L", deadline: "2027-01-20", status: "PUBLISHED", skills: ["Node.js", "PostgreSQL", "Express", "TypeScript"], desc: "Design scalable REST APIs and relational schemas powering HireTrack's recruitment engine.", resp: ["Build modular Express + TypeScript microservices", "Optimize PostgreSQL queries and indexes", "Lead peer code reviews and API security checks"], qual: ["B.Tech/M.Tech in CS or equivalent", "3+ years production Node.js & PostgreSQL experience", "Strong grasp of REST security & RBAC"] },
      { id: "job-2", code: "HT-JOB-0002", title: "Product Designer (UI/UX)", dept: "Design", location: "Remote", mode: "Remote", type: "Full-Time", exp: "2–4 yrs", salary: "₹12L – ₹18L", deadline: "2027-01-15", status: "PUBLISHED", skills: ["Figma", "Design Systems", "Wireframing", "Accessibility"], desc: "Craft accessible, responsive SaaS workflows and maintain our Figma component library.", resp: ["Own candidate and recruiter UX journeys", "Maintain WCAG 2.1 AA design tokens", "Run usability reviews with product leads"], qual: ["2+ years SaaS product design experience", "Strong Figma Auto Layout portfolio"] },
      { id: "job-3", code: "HT-JOB-0003", title: "Frontend React Developer", dept: "Engineering", location: "Hyderabad", mode: "Onsite", type: "Full-Time", exp: "1–3 yrs", salary: "₹10L – ₹15L", deadline: "2027-01-25", status: "PUBLISHED", skills: ["React", "TypeScript", "Tailwind CSS", "REST APIs"], desc: "Build responsive, high-performance interfaces using React, Vite, and TypeScript.", resp: ["Translate Figma specs into reusable components", "Implement loading/empty/error states", "Collaborate on frontend tests"], qual: ["1+ year React & TypeScript experience", "Understanding of responsive CSS & accessibility"] },
      { id: "job-4", code: "HT-JOB-0004", title: "HR Operations Intern", dept: "People", location: "Chennai", mode: "Hybrid", type: "Internship", exp: "0–1 yrs", salary: "₹25k / mo", deadline: "2027-01-10", status: "PUBLISHED", skills: ["Communication", "Scheduling", "Excel", "ATS"], desc: "Support recruiters with interview scheduling, candidate communications, and pipeline tracking.", resp: ["Coordinate interview logistics", "Maintain accurate candidate pipeline statuses"], qual: ["Final-year student or recent graduate", "Strong written communication"] },
      { id: "job-5", code: "HT-JOB-0005", title: "QA Automation Engineer", dept: "Quality", location: "Pune", mode: "Hybrid", type: "Contract", exp: "2–4 yrs", salary: "₹11L – ₹16L", deadline: "2027-01-30", status: "PUBLISHED", skills: ["Postman", "Playwright", "Supertest", "Security QA"], desc: "Own API integration tests, RBAC negative testing, and cross-viewport verification.", resp: ["Build automated API & security test suites", "Document test reports and defect triage"], qual: ["2+ years API/UI test automation", "Experience testing auth & file upload flows"] },
      { id: "job-6", code: "HT-JOB-0006", title: "DevOps Cloud Engineer", dept: "Platform", location: "Bengaluru", mode: "Remote", type: "Full-Time", exp: "3–5 yrs", salary: "₹16L – ₹24L", deadline: "2026-12-10", status: "CLOSED", skills: ["AWS", "Docker", "PostgreSQL", "GitHub Actions"], desc: "Manage CI/CD pipelines, container deployments, and private S3 storage security.", resp: ["Maintain GitHub Actions workflows", "Configure backups & monitoring"], qual: ["3+ years AWS & Docker experience"] }
    ],
    applications: [
      { id: "app-1", candidate: "Priya Sharma", initials: "PS", email: "priya.sharma@example.com", phone: "+91 98765 43210", jobId: "job-1", jobTitle: "Senior Backend Engineer", stage: "INTERVIEW_SCHEDULED", appliedAt: "2026-12-18", exp: "4 yrs", skills: ["Node.js", "PostgreSQL", "Docker"], resume: "Priya_Sharma_Resume.pdf", notes: ["Strong schema normalization experience during screening."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-18" }, { from: "APPLIED", to: "UNDER_REVIEW", by: "Aarav Mehta", at: "2026-12-19" }, { from: "UNDER_REVIEW", to: "SHORTLISTED", by: "Aarav Mehta", at: "2026-12-20" }, { from: "SHORTLISTED", to: "INTERVIEW_SCHEDULED", by: "Aarav Mehta", at: "2026-12-21" }], rejectionCode: "" },
      { id: "app-2", candidate: "Rohan Verma", initials: "RV", email: "rohan.verma@example.com", phone: "+91 98111 22334", jobId: "job-3", jobTitle: "Frontend React Developer", stage: "APPLIED", appliedAt: "2026-12-22", exp: "2 yrs", skills: ["React", "TypeScript", "CSS"], resume: "Rohan_Verma_CV.pdf", notes: [], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-22" }], rejectionCode: "" },
      { id: "app-3", candidate: "Ananya Iyer", initials: "AI", email: "ananya.iyer@example.com", phone: "+91 99000 11223", jobId: "job-2", jobTitle: "Product Designer (UI/UX)", stage: "UNDER_REVIEW", appliedAt: "2026-12-20", exp: "3 yrs", skills: ["Figma", "Design Systems", "UX Research"], resume: "Ananya_Iyer_Portfolio.pdf", notes: ["Clean Figma component showcase reviewed."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-20" }, { from: "APPLIED", to: "UNDER_REVIEW", by: "Aarav Mehta", at: "2026-12-21" }], rejectionCode: "" },
      { id: "app-4", candidate: "Karthik Nair", initials: "KN", email: "karthik.nair@example.com", phone: "+91 97400 55667", jobId: "job-1", jobTitle: "Senior Backend Engineer", stage: "SHORTLISTED", appliedAt: "2026-12-17", exp: "5 yrs", skills: ["PostgreSQL", "Express", "Redis"], resume: "Karthik_Nair_Resume.docx", notes: ["Matches RBAC & AWS S3 requirements closely."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-17" }, { from: "APPLIED", to: "SHORTLISTED", by: "Aarav Mehta", at: "2026-12-19" }], rejectionCode: "" },
      { id: "app-5", candidate: "Meera Patel", initials: "MP", email: "meera.patel@example.com", phone: "+91 98222 88990", jobId: "job-5", jobTitle: "QA Automation Engineer", stage: "INTERVIEW_COMPLETED", appliedAt: "2026-12-12", exp: "3 yrs", skills: ["Postman", "Playwright", "SQL"], resume: "Meera_Patel_QA.pdf", notes: ["HM feedback: STRONG_YES — excellent security testing instincts."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-12" }, { from: "APPLIED", to: "INTERVIEW_COMPLETED", by: "Aarav Mehta", at: "2026-12-21" }], rejectionCode: "" },
      { id: "app-6", candidate: "Vikram Rao", initials: "VR", email: "vikram.rao@example.com", phone: "+91 96543 21098", jobId: "job-3", jobTitle: "Frontend React Developer", stage: "SELECTED", appliedAt: "2026-12-09", exp: "2.5 yrs", skills: ["React", "Tailwind CSS", "Vite"], resume: "Vikram_Rao_FE.pdf", notes: ["Final selection approved by Engineering Lead."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-09" }, { from: "INTERVIEW_COMPLETED", to: "SELECTED", by: "Aarav Mehta", at: "2026-12-22" }], rejectionCode: "" },
      { id: "app-7", candidate: "Neha Kulkarni", initials: "NK", email: "neha.k@example.com", phone: "+91 99887 77665", jobId: "job-4", jobTitle: "HR Operations Intern", stage: "REJECTED", appliedAt: "2026-12-11", exp: "0 yrs", skills: ["Excel", "Communication"], resume: "Neha_K_Resume.pdf", notes: ["Unavailable for hybrid schedule in Chennai."], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-11" }, { from: "UNDER_REVIEW", to: "REJECTED", by: "Aarav Mehta", at: "2026-12-15" }], rejectionCode: "ELIGIBILITY_MISMATCH" }
    ],
    interviews: [
      { id: "int-1", appId: "app-1", candidate: "Priya Sharma", jobTitle: "Senior Backend Engineer", round: "Technical Round 1", date: "2026-12-28", time: "10:30", tz: "Asia/Kolkata", mode: "VIDEO", link: "https://meet.example.com/ht-be-101", interviewer: "Siddharth Rao (HM)", status: "SCHEDULED" },
      { id: "int-2", appId: "app-5", candidate: "Meera Patel", jobTitle: "QA Automation Engineer", round: "Security & API Review", date: "2026-12-21", time: "15:00", tz: "Asia/Kolkata", mode: "VIDEO", link: "https://meet.example.com/ht-qa-204", interviewer: "Kavya Menon (Tech Lead)", status: "COMPLETED" },
      { id: "int-3", appId: "app-4", candidate: "Karthik Nair", jobTitle: "Senior Backend Engineer", round: "Recruiter Screening", date: "2026-12-28", time: "10:30", tz: "Asia/Kolkata", mode: "PHONE", link: "+91 97400 55667", interviewer: "Aarav Mehta (Recruiter)", status: "SCHEDULED" }
    ]
  };

  const stageMeta = (key) => STAGES.find((s) => s.key === key) || STAGES[0];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg, type = "info") {
    const root = document.getElementById("toastRoot");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function renderNavBar() {
    const nav = document.getElementById("screenNav");
    nav.innerHTML = SCREENS.map((s) =>
      `<button class="proto-btn ${state.screen === s.id ? "active" : ""}" data-nav="${s.id}">${s.label}</button>`
    ).join("");
    nav.querySelectorAll("[data-nav]").forEach((btn) =>
      btn.addEventListener("click", () => go(btn.dataset.nav))
    );
  }

  function go(screenId) {
    state.screen = screenId;
    state.drawerOpen = false;
    state.modal = null;
    if (["cand-dash", "apply"].includes(screenId)) state.role = "CANDIDATE";
    if (["rec-dash", "pipeline", "interviews"].includes(screenId)) state.role = "RECRUITER";
    render();
  }

  function renderAppShell(role, contentHtml, title, subtitle, headerRight = "") {
    const isRec = role === "RECRUITER";
    const unread = state.notifications.filter((n) => n.unread).length;
    const navItems = isRec
      ? [
          { id: "rec-dash", label: "Dashboard" },
          { id: "pipeline", label: "Pipeline", badge: state.applications.length },
          { id: "interviews", label: "Interviews", badge: state.interviews.filter((i) => i.status === "SCHEDULED").length },
          { id: "jobs", label: "Jobs Board" }
        ]
      : [
          { id: "cand-dash", label: "Dashboard" },
          { id: "jobs", label: "Browse Jobs", badge: state.jobs.filter((j) => j.status === "PUBLISHED").length },
          { id: "job-detail", label: "Job Details" },
          { id: "apply", label: "Apply Form" }
        ];

    const stateBanner = state.uiState === "loading"
      ? `<div class="card">${[1, 2, 3].map(() => `<div class="skeleton mb-3" style="height:22px;width:${60 + Math.random() * 35}%"></div>`).join("")}<div class="skeleton" style="height:120px;width:100%"></div></div>`
      : state.uiState === "empty"
      ? `<div class="empty-state"><div style="font-size:28px;color:var(--color-text-muted)">&#9711;</div><h3>Nothing to display here yet</h3><p>No records matched this view. Reset filters or start a new action to populate this screen.</p><button class="btn btn-primary" data-reset-state>Return to Default State</button></div>`
      : state.uiState === "error"
      ? `<div class="alert alert-danger" role="alert"><div><strong>Unable to load data.</strong> Simulated API error (HTTP 500). Your saved work is safe. <div class="mt-2"><button class="btn btn-secondary btn-sm" data-reset-state>Retry</button></div></div></div>`
      : contentHtml;

    return `
      <div class="app-shell">
        <aside class="sidebar" aria-label="Primary Sidebar">
          <div class="logo-row"><span class="logo-mark">H</span><span>HireTrack</span></div>
          <div class="nav-section-label">${isRec ? "Recruiter Workspace" : "Candidate Portal"}</div>
          ${navItems.map((it) => `
            <button class="nav-item ${state.screen === it.id ? "active" : ""}" data-go="${it.id}">
              <span>${it.label}</span>
              ${it.badge !== undefined ? `<span class="nav-badge">${it.badge}</span>` : ""}
            </button>`).join("")}
          <div class="nav-section-label">Account</div>
          <button class="nav-item" data-go="login">Sign Out</button>
          <div style="margin-top:auto;padding:12px 10px 4px;border-top:1px solid var(--color-border);font-size:12px;color:var(--color-text-muted)">
            Signed in as<br/><strong style="color:var(--color-text-primary)">${isRec ? "Aarav Mehta (HR)" : "Priya Sharma"}</strong>
          </div>
        </aside>
        <div class="main-col">
          <header class="topbar">
            <div class="topbar-left">
              <button class="mobile-menu-btn" data-open-mobile-nav aria-label="Open menu">&#9776;</button>
              <div style="font-weight:600;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${isRec ? "Recruiter Console" : "Candidate Portal"}</div>
            </div>
            <div class="topbar-right">
              <button class="icon-btn" data-open-notifs aria-label="Notifications">
                &#128276;${unread ? `<span class="notif-dot">${unread}</span>` : ""}
              </button>
              <div class="avatar ${isRec ? "teal" : ""}" title="${isRec ? "Aarav Mehta" : "Priya Sharma"}">${isRec ? "AM" : "PS"}</div>
            </div>
          </header>
          <section class="page-content">
            <div class="page-header">
              <div>
                <h1 class="page-title">${title}</h1>
                ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ""}
              </div>
              <div class="flex gap-2 flex-wrap">${headerRight}</div>
            </div>
            ${stateBanner}
          </section>
        </div>
      </div>`;
  }

  /* ========================================================================
     SCREEN 01: LOGIN
     ======================================================================== */
  function viewLogin() {
    return `
      <div class="auth-layout">
        <div class="auth-hero">
          <div>
            <div class="logo-row" style="color:#FFF;padding:0"><span class="logo-mark">H</span><span>HireTrack</span></div>
            <h1>Streamlined hiring for modern teams.</h1>
            <p>Centralize job openings, candidate profiles, secure resumes, 7-stage pipelines, and interview schedules in one accessible workspace.</p>
            <div class="auth-feature"><span class="auth-feature-dot"></span><span><strong>Role-Based Security:</strong> Protected backend RBAC for Candidates, Recruiters, Hiring Managers &amp; Admins.</span></div>
            <div class="auth-feature"><span class="auth-feature-dot"></span><span><strong>Private Resume Storage:</strong> Validated PDF/DOCX uploads stored securely off-disk with signed downloads.</span></div>
            <div class="auth-feature"><span class="auth-feature-dot"></span><span><strong>Transparent Progress:</strong> Real-time candidate status tracking across all 7 SRS stages.</span></div>
          </div>
          <div style="font-size:12px;color:#64748B">Big Bucks Innovation · Task 03 Interactive Wireframe (Synthetic Demo)</div>
        </div>
        <div class="auth-panel">
          <div class="auth-card">
            <div class="logo-row" style="padding:0 0 12px"><span class="logo-mark">H</span><span>HireTrack</span></div>
            <h2 style="margin:0 0 4px;font-size:20px">Welcome back</h2>
            <p class="text-secondary mb-4" style="margin-top:0">Sign in to your candidate or recruiter workspace.</p>
            <div id="loginErr"></div>
            <form id="loginForm" novalidate>
              <div class="field">
                <label class="field-label" for="loginEmail">Email Address <span class="req">*</span></label>
                <input id="loginEmail" class="input" type="email" value="priya.sharma@example.com" placeholder="you@company.com" required />
                <span class="field-error" id="loginEmailErr"></span>
              </div>
              <div class="field">
                <label class="field-label" for="loginPass">Password <span class="req">*</span></label>
                <div class="input-group">
                  <input id="loginPass" class="input" type="password" value="HireTrack@2026" placeholder="Enter password" style="padding-right:56px" required />
                  <button type="button" class="input-toggle" data-toggle-pw="loginPass">Show</button>
                </div>
                <span class="field-error" id="loginPassErr"></span>
              </div>
              <div class="flex items-center justify-between mb-4">
                <label class="flex items-center gap-2 text-sm text-secondary" style="cursor:pointer">
                  <input type="checkbox" checked /> Remember me
                </label>
                <a href="#" class="text-sm" data-forgot-pw>Forgot password?</a>
              </div>
              <button type="submit" class="btn btn-primary btn-block btn-lg">Sign In</button>
            </form>
            <hr class="divider" />
            <div class="text-sm text-muted mb-2" style="text-align:center">Prototype Quick Jump</div>
            <div class="flex gap-2">
              <button class="btn btn-secondary btn-sm" style="flex:1" data-go="cand-dash">Candidate View</button>
              <button class="btn btn-secondary btn-sm" style="flex:1" data-go="rec-dash">Recruiter View</button>
            </div>
            <p class="text-sm text-secondary mt-4" style="text-align:center;margin-bottom:0">
              New candidate? <a href="#" data-go="register"><strong>Create account</strong></a>
            </p>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
     SCREEN 02: CANDIDATE REGISTRATION
     ======================================================================== */
  function viewRegister() {
    return `
      <div class="auth-layout">
        <div class="auth-hero">
          <div>
            <div class="logo-row" style="color:#FFF;padding:0"><span class="logo-mark">H</span><span>HireTrack</span></div>
            <h1>Build your profile once. Apply in seconds.</h1>
            <p>Track every application from submission through interview completion and final selection with zero email guesswork.</p>
          </div>
          <div style="font-size:12px;color:#64748B">Public signup creates Candidate (APPLICANT) accounts only · BR-01</div>
        </div>
        <div class="auth-panel">
          <div class="auth-card" style="max-width:510px">
            <h2 style="margin:0 0 4px;font-size:20px">Create Candidate Account</h2>
            <p class="text-secondary mb-3" style="margin-top:0">Fields marked <span class="req">*</span> are required.</p>
            <form id="regForm" novalidate>
              <div class="field">
                <label class="field-label" for="regName">Full Name <span class="req">*</span></label>
                <input id="regName" class="input" placeholder="e.g., Priya Sharma" />
                <span class="field-error" id="regNameErr"></span>
              </div>
              <div class="form-row">
                <div class="field">
                  <label class="field-label" for="regEmail">Email Address <span class="req">*</span></label>
                  <input id="regEmail" class="input" type="email" placeholder="priya@example.com" />
                  <span class="field-error" id="regEmailErr"></span>
                </div>
                <div class="field">
                  <label class="field-label" for="regPhone">Phone Number <span class="req">*</span></label>
                  <input id="regPhone" class="input" type="tel" placeholder="+91 98765 43210" />
                  <span class="field-error" id="regPhoneErr"></span>
                </div>
              </div>
              <div class="form-row">
                <div class="field">
                  <label class="field-label" for="regPass">Password <span class="req">*</span></label>
                  <div class="input-group">
                    <input id="regPass" class="input" type="password" placeholder="Min 8 chars" style="padding-right:52px" />
                    <button type="button" class="input-toggle" data-toggle-pw="regPass">Show</button>
                  </div>
                  <span class="field-error" id="regPassErr"></span>
                </div>
                <div class="field">
                  <label class="field-label" for="regConfirm">Confirm Password <span class="req">*</span></label>
                  <input id="regConfirm" class="input" type="password" placeholder="Repeat password" />
                  <span class="field-error" id="regConfirmErr"></span>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="regFile">Resume Upload <span class="text-muted">(Optional at signup · PDF/DOCX ≤ 5 MB)</span></label>
                <input id="regFile" class="input" type="file" accept=".pdf,.docx" style="padding-top:7px" />
                <span class="field-error" id="regFileErr"></span>
              </div>
              <div class="field">
                <label class="flex items-center gap-2 text-sm text-secondary" style="cursor:pointer;align-items:flex-start">
                  <input id="regTerms" type="checkbox" style="margin-top:2px" />
                  <span>I agree to the Terms &amp; Privacy Notice consenting to recruitment data processing <span class="req">*</span></span>
                </label>
                <span class="field-error" id="regTermsErr"></span>
              </div>
              <button type="submit" class="btn btn-primary btn-block btn-lg">Create Account</button>
            </form>
            <p class="text-sm text-secondary mt-3" style="text-align:center;margin-bottom:0">
              Already registered? <a href="#" data-go="login"><strong>Sign in</strong></a>
            </p>
          </div>
        </div>
      </div>`;
  }

  /* ========================================================================
     SCREEN 03: CANDIDATE DASHBOARD
     ======================================================================== */
  function viewCandDash() {
    const myApps = state.applications.filter((a) => a.email === "priya.sharma@example.com");
    const myInts = state.interviews.filter((i) => i.candidate === "Priya Sharma" && i.status === "SCHEDULED");
    const recs = state.jobs.filter((j) => j.status === "PUBLISHED").slice(0, 2);
    const body = `
      <div class="grid-4 mb-4">
        <div class="card kpi-card"><div class="kpi-label">Applied Jobs</div><div class="kpi-value">${myApps.length}</div><div class="kpi-meta">Tracked live</div></div>
        <div class="card kpi-card"><div class="kpi-label">Under Review / Shortlist</div><div class="kpi-value">${myApps.filter((a) => ["UNDER_REVIEW", "SHORTLISTED"].includes(a.stage)).length}</div><div class="kpi-meta">Active screening</div></div>
        <div class="card kpi-card"><div class="kpi-label">Upcoming Interviews</div><div class="kpi-value">${myInts.length}</div><div class="kpi-meta">Next: Dec 28</div></div>
        <div class="card kpi-card"><div class="kpi-label">Saved Jobs</div><div class="kpi-value">${state.savedJobs.size}</div><div class="kpi-meta">Assumption · Ph 1.1</div></div>
      </div>

      <div class="grid-main-side">
        <div>
          ${myInts.length ? `
          <div class="card mb-4" style="border-left:4px solid var(--color-accent-600)">
            <div class="card-title"><span>Upcoming Interview</span><span class="badge badge-warning">SCHEDULED</span></div>
            <div class="flex justify-between items-center flex-wrap gap-3">
              <div>
                <div style="font-weight:600;font-size:15px">${esc(myInts[0].round)} — ${esc(myInts[0].jobTitle)}</div>
                <div class="text-secondary text-sm mt-2">${esc(myInts[0].date)} · ${esc(myInts[0].time)} (${esc(myInts[0].tz)}) · ${esc(myInts[0].mode)}</div>
              </div>
              <button class="btn btn-primary btn-sm" data-toast="Simulated joining external meeting link (${esc(myInts[0].link)})">Join Meeting</button>
            </div>
          </div>` : ""}

          <div class="card mb-4">
            <div class="card-title"><span>My Applications &amp; Status</span><button class="btn btn-ghost btn-sm" data-go="jobs">Browse More →</button></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Position</th><th>Applied</th><th>Status</th><th>Resume</th></tr></thead>
                <tbody>
                  ${myApps.map((a) => {
                    const sm = stageMeta(a.stage);
                    return `<tr>
                      <td><strong>${esc(a.jobTitle)}</strong><div class="mono">${esc(a.id.toUpperCase())}</div></td>
                      <td class="text-secondary">${esc(a.appliedAt)}</td>
                      <td><span class="badge ${sm.badge}">${sm.candidateLabel}</span></td>
                      <td class="text-sm text-secondary">${esc(a.resume)}</td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>
            <div class="text-sm text-muted mt-3">Internal recruiter notes, rejection codes, and interviewer ratings are strictly hidden from candidate views (BR-07).</div>
          </div>

          <div class="card">
            <div class="card-title"><span>Recommended Jobs</span><span class="badge badge-neutral">UI Assumption</span></div>
            <div class="grid-2">
              ${recs.map((j) => `
                <div class="card" style="padding:14px">
                  <div class="mono">${j.code}</div>
                  <div style="font-weight:600;margin:4px 0">${esc(j.title)}</div>
                  <div class="text-sm text-secondary mb-2">${esc(j.location)} · ${esc(j.mode)} · ${esc(j.exp)}</div>
                  <button class="btn btn-secondary btn-sm" data-view-job="${j.id}">View Details</button>
                </div>`).join("")}
            </div>
          </div>
        </div>

        <div>
          <div class="card mb-4">
            <div class="flex items-center gap-3 mb-3">
              <div class="avatar" style="width:44px;height:44px;font-size:15px">PS</div>
              <div>
                <div style="font-weight:700">Priya Sharma</div>
                <div class="text-sm text-secondary">Backend Engineer · 4 yrs exp</div>
              </div>
            </div>
            <div class="flex justify-between text-sm mb-2"><span>Profile Completion</span><strong>85%</strong></div>
            <div class="progress-track mb-3"><div class="progress-fill" style="width:85%"></div></div>
            <div class="chips-row mb-3">${["Node.js", "PostgreSQL", "Express", "Docker"].map((s) => `<span class="chip">${s}</span>`).join("")}</div>
            <button class="btn btn-secondary btn-sm btn-block" data-toast="Profile editor opened (mapped to /candidates/me)">Complete Profile</button>
          </div>

          <div class="card mb-4">
            <div class="card-title"><span>Recent Notifications</span><button class="btn btn-ghost btn-sm" data-mark-all-read>Mark all read</button></div>
            ${state.notifications.map((n) => `
              <div style="padding:10px 0;border-bottom:1px solid var(--color-border)">
                <div class="flex items-center justify-between gap-2">
                  <strong class="text-sm">${n.unread ? `<span style="color:var(--color-primary-700)">●</span> ` : ""}${esc(n.title)}</strong>
                  <span class="text-muted" style="font-size:11px">${esc(n.time)}</span>
                </div>
                <div class="text-sm text-secondary mt-2" style="margin-top:3px">${esc(n.msg)}</div>
              </div>`).join("")}
          </div>

          <div class="card">
            <div class="card-title"><span>Recently Viewed</span><span class="badge badge-neutral">Ph 1.1</span></div>
            ${state.recentlyViewed.map((id) => {
              const j = state.jobs.find((x) => x.id === id);
              return j ? `<div class="flex justify-between items-center" style="padding:6px 0"><a href="#" data-view-job="${j.id}">${esc(j.title)}</a><span class="text-muted text-sm">${esc(j.location)}</span></div>` : "";
            }).join("")}
          </div>
        </div>
      </div>`;
    return renderAppShell("CANDIDATE", body, "Welcome back, Priya", "Track your applications, interviews, and saved opportunities.", `<button class="btn btn-primary" data-go="jobs">Browse Open Jobs</button>`);
  }

  /* ========================================================================
     SCREEN 04: JOB LISTING PAGE
     ======================================================================== */
  function viewJobs() {
    const f = state.jobFilters;
    let list = state.jobs.filter((j) => j.status === "PUBLISHED");
    if (f.q) list = list.filter((j) => `${j.title} ${j.skills.join(" ")} ${j.dept}`.toLowerCase().includes(f.q.toLowerCase()));
    if (f.location) list = list.filter((j) => j.location === f.location);
    if (f.type) list = list.filter((j) => j.type === f.type);
    if (f.dept) list = list.filter((j) => j.dept === f.dept);
    if (f.sort === "deadline") list.sort((a, b) => a.deadline.localeCompare(b.deadline));

    const body = `
      <div class="grid-filter-list">
        <aside class="card" style="height:fit-content">
          <div class="card-title"><span>Filters</span><button class="btn btn-ghost btn-sm" data-clear-job-filters>Reset</button></div>
          <div class="field"><label class="field-label" for="jfQ">Job Title / Skill</label><input id="jfQ" class="input" placeholder="e.g. React, Node.js" value="${esc(f.q)}" /></div>
          <div class="field"><label class="field-label" for="jfLoc">Location</label>
            <select id="jfLoc" class="select"><option value="">All Locations</option>${["Bengaluru", "Hyderabad", "Pune", "Chennai", "Remote"].map((l) => `<option ${f.location === l ? "selected" : ""}>${l}</option>`).join("")}</select>
          </div>
          <div class="field"><label class="field-label" for="jfType">Employment Type</label>
            <select id="jfType" class="select"><option value="">All Types</option>${["Full-Time", "Contract", "Internship"].map((t) => `<option ${f.type === t ? "selected" : ""}>${t}</option>`).join("")}</select>
          </div>
          <div class="field"><label class="field-label" for="jfDept">Category / Department</label>
            <select id="jfDept" class="select"><option value="">All Departments</option>${["Engineering", "Design", "People", "Quality"].map((d) => `<option ${f.dept === d ? "selected" : ""}>${d}</option>`).join("")}</select>
          </div>
          <div class="field"><label class="field-label" for="jfSort">Sort By</label>
            <select id="jfSort" class="select"><option value="newest" ${f.sort === "newest" ? "selected" : ""}>Newest</option><option value="deadline" ${f.sort === "deadline" ? "selected" : ""}>Closing Soon</option></select>
          </div>
          <div class="text-sm text-muted">Note: Experience &amp; salary filters marked optional per SRS V1.0.</div>
        </aside>

        <div>
          <div class="flex justify-between items-center mb-3 flex-wrap gap-2">
            <span class="text-secondary text-sm">Showing <strong>${list.length}</strong> open position${list.length === 1 ? "" : "s"}</span>
            <span class="badge badge-neutral">Public Read-Only · DEC-08</span>
          </div>
          ${list.length === 0 ? `<div class="empty-state"><h3>No matching openings</h3><p>Try broadening your keyword or clearing active filters.</p><button class="btn btn-secondary" data-clear-job-filters>Clear Filters</button></div>` : `
          <div class="grid-2">
            ${list.map((j) => {
              const saved = state.savedJobs.has(j.id);
              return `
              <article class="card" style="display:flex;flex-direction:column;justify-content:space-between">
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <span class="mono">${j.code}</span>
                    <button class="btn btn-ghost btn-sm" data-save-job="${j.id}" aria-label="Save Job">${saved ? "&#9829; Saved" : "&#9825; Save"}</button>
                  </div>
                  <h3 style="margin:0 0 4px;font-size:16px"><a href="#" data-view-job="${j.id}" style="color:var(--color-text-primary)">${esc(j.title)}</a></h3>
                  <div class="text-sm text-secondary mb-3">${esc(j.dept)} · ${esc(j.location)} (${esc(j.mode)}) · ${esc(j.type)}</div>
                  <div class="chips-row mb-3">${j.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
                </div>
                <div>
                  <div class="flex justify-between text-sm text-muted mb-3"><span>${esc(j.exp)} · ${esc(j.salary)}</span><span>Due ${esc(j.deadline)}</span></div>
                  <div class="flex gap-2">
                    <button class="btn btn-secondary btn-sm" style="flex:1" data-view-job="${j.id}">View Details</button>
                    <button class="btn btn-primary btn-sm" style="flex:1" data-apply-job="${j.id}">Apply Now</button>
                  </div>
                </div>
              </article>`;
            }).join("")}
          </div>
          <div class="pagination"><span>Showing 1–${list.length} of ${list.length}</span><div class="flex gap-2"><button class="btn btn-secondary btn-sm" disabled>Prev</button><button class="btn btn-secondary btn-sm" disabled>Next</button></div></div>`}
        </div>
      </div>`;
    return renderAppShell(state.role, body, "Open Positions", "Explore published career opportunities at Big Bucks Innovation.");
  }

  /* ========================================================================
     SCREEN 05: JOB DETAILS PAGE
     ======================================================================== */
  function viewJobDetail() {
    const j = state.jobs.find((x) => x.id === state.selectedJobId) || state.jobs[0];
    const saved = state.savedJobs.has(j.id);
    const already = state.applications.some((a) => a.jobId === j.id && a.email === "priya.sharma@example.com");
    const body = `
      <div class="mb-3"><a href="#" data-go="jobs" class="text-sm">← Back to Job Listings</a></div>
      <div class="grid-main-side">
        <div class="card">
          <div class="flex items-center gap-2 mb-2 flex-wrap">
            <span class="mono">${j.code}</span>
            <span class="badge ${j.status === "PUBLISHED" ? "badge-success" : "badge-neutral"}">${j.status}</span>
            <span class="badge badge-info">${esc(j.type)}</span>
          </div>
          <h2 style="margin:6px 0 8px;font-size:22px">${esc(j.title)}</h2>
          <div class="text-secondary mb-4">Big Bucks Innovation · ${esc(j.dept)} · ${esc(j.location)} (${esc(j.mode)})</div>
          <hr class="divider" />
          <h3>About the Role</h3>
          <p class="text-secondary">${esc(j.desc)}</p>
          <h3>Key Responsibilities</h3>
          <ul class="text-secondary" style="padding-left:18px">${j.resp.map((r) => `<li class="mb-2">${esc(r)}</li>`).join("")}</ul>
          <h3>Required Qualifications &amp; Eligibility</h3>
          <ul class="text-secondary" style="padding-left:18px">${j.qual.map((q) => `<li class="mb-2">${esc(q)}</li>`).join("")}</ul>
          <h3>Required Skills</h3>
          <div class="chips-row">${j.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
        </div>

        <aside class="card" style="height:fit-content">
          <h3 style="margin-top:0">Position Summary</h3>
          <div class="text-sm" style="display:grid;gap:10px">
            <div class="flex justify-between"><span class="text-muted">Experience</span><strong>${esc(j.exp)}</strong></div>
            <div class="flex justify-between"><span class="text-muted">Compensation</span><strong>${esc(j.salary)}</strong></div>
            <div class="flex justify-between"><span class="text-muted">Work Mode</span><strong>${esc(j.mode)}</strong></div>
            <div class="flex justify-between"><span class="text-muted">Location</span><strong>${esc(j.location)}</strong></div>
            <div class="flex justify-between"><span class="text-muted">Deadline</span><strong>${esc(j.deadline)}</strong></div>
          </div>
          <hr class="divider" />
          ${already ? `<div class="alert alert-info">You have already applied to this role.</div><button class="btn btn-secondary btn-block" data-go="cand-dash">Track Application</button>`
            : j.status !== "PUBLISHED" ? `<button class="btn btn-secondary btn-block" disabled>Position Closed</button>`
            : `<button class="btn btn-primary btn-block btn-lg mb-2" data-apply-job="${j.id}">Apply Now</button>`}
          <button class="btn btn-secondary btn-block mt-2" data-save-job="${j.id}">${saved ? "&#9829; Saved" : "&#9825; Save Job (Ph 1.1)"}</button>
        </aside>
      </div>`;
    return renderAppShell(state.role, body, j.title, `${j.dept} · ${j.location}`);
  }

  /* ========================================================================
     SCREEN 06: APPLICATION SUBMISSION FORM
     ======================================================================== */
  function viewApply() {
    const j = state.jobs.find((x) => x.id === state.selectedJobId) || state.jobs[0];
    if (state.applySubmittedRef) {
      const done = `
        <div class="card" style="max-width:620px;margin:0 auto;text-align:center;padding:36px 24px">
          <div style="width:52px;height:52px;border-radius:50%;background:var(--color-success-bg);color:var(--color-success);font-size:26px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">&#10003;</div>
          <h2 style="margin:0 0 6px">Application Submitted!</h2>
          <p class="text-secondary">Your application for <strong>${esc(j.title)}</strong> has been recorded with your resume snapshot (<strong>${esc(state.applyDraft.resumeName)}</strong>).</p>
          <div class="card" style="background:var(--color-bg-canvas);margin:16px 0;text-align:left">
            <div class="flex justify-between text-sm mb-2"><span class="text-muted">Reference ID</span><span class="mono">${esc(state.applySubmittedRef)}</span></div>
            <div class="flex justify-between text-sm"><span class="text-muted">Current Stage</span><span class="badge badge-info">Application Submitted</span></div>
          </div>
          <div class="flex gap-2 justify-between">
            <button class="btn btn-secondary" style="flex:1" data-go="jobs">Browse More Jobs</button>
            <button class="btn btn-primary" style="flex:1" data-go="cand-dash">Track Application</button>
          </div>
        </div>`;
      return renderAppShell("CANDIDATE", done, "Application Confirmation", j.title);
    }

    const s = state.applyStep;
    const stepHtml = s === 1 ? `
      <div class="form-row">
        <div class="field"><label class="field-label">Full Name <span class="req">*</span></label><input class="input" value="Priya Sharma" /></div>
        <div class="field"><label class="field-label">Email Address <span class="req">*</span></label><input class="input" value="priya.sharma@example.com" /></div>
      </div>
      <div class="form-row">
        <div class="field"><label class="field-label">Phone Number <span class="req">*</span></label><input class="input" value="+91 98765 43210" /></div>
        <div class="field"><label class="field-label">Current Location</label><input class="input" value="Bengaluru" /></div>
      </div>
      <div class="flex justify-between mt-4"><button class="btn btn-secondary" data-view-job="${j.id}">Cancel</button><button class="btn btn-primary" data-apply-step="2">Continue: Resume &amp; Notes →</button></div>`
      : s === 2 ? `
      <div class="field">
        <label class="field-label">Resume Snapshot <span class="req">*</span> <span class="text-muted">(Immutable per application · DEC-03)</span></label>
        <div class="dropzone has-file" id="applyDropzone">
          <div style="font-weight:600;color:var(--color-success)">&#10003; ${esc(state.applyDraft.resumeName)}</div>
          <div class="text-sm text-secondary mt-2">PDF/DOCX validated · Max 5 MB · Click below to replace</div>
          <input id="applyFile" type="file" accept=".pdf,.docx" style="margin-top:10px" />
        </div>
        <span class="field-error" id="applyFileErr"></span>
      </div>
      <div class="field"><label class="field-label" for="applyCover">Cover Letter / Note <span class="text-muted">(Optional)</span></label><textarea id="applyCover" class="textarea" placeholder="Share why you are a great fit...">${esc(state.applyDraft.coverLetter)}</textarea></div>
      <div class="form-row">
        <div class="field"><label class="field-label" for="applyNotice">Notice Period <span class="badge badge-neutral">Ph 1.1</span></label><select id="applyNotice" class="select">${["Immediate", "15 days", "30 days", "60 days"].map((n) => `<option ${state.applyDraft.notice === n ? "selected" : ""}>${n}</option>`).join("")}</select></div>
        <div class="field"><label class="field-label" for="applyPort">Portfolio / GitHub URL</label><input id="applyPort" class="input" value="${esc(state.applyDraft.portfolio)}" /></div>
      </div>
      <div class="flex justify-between mt-4"><button class="btn btn-secondary" data-apply-step="1">← Back</button><button class="btn btn-primary" data-apply-step="3">Review Application →</button></div>`
      : `
      <div class="alert alert-info">Please review before submitting. Duplicate applications to the same job are blocked by the server (HTTP 409).</div>
      <div class="card mb-3" style="background:var(--color-bg-canvas)">
        <div class="text-sm" style="display:grid;gap:8px">
          <div class="flex justify-between"><span class="text-muted">Role</span><strong>${esc(j.title)} (${j.code})</strong></div>
          <div class="flex justify-between"><span class="text-muted">Candidate</span><strong>Priya Sharma</strong></div>
          <div class="flex justify-between"><span class="text-muted">Resume Attached</span><strong>${esc(state.applyDraft.resumeName)}</strong></div>
          <div class="flex justify-between"><span class="text-muted">Notice Period</span><strong>${esc(state.applyDraft.notice)}</strong></div>
        </div>
      </div>
      <div class="flex justify-between mt-4"><button class="btn btn-secondary" data-apply-step="2">← Edit</button><button class="btn btn-primary btn-lg" data-submit-application="${j.id}">Submit Application</button></div>`;

    const body = `
      <div class="card" style="max-width:740px;margin:0 auto">
        <div class="stepper">
          <div class="step ${s === 1 ? "active" : "done"}"><span class="step-num">${s > 1 ? "✓" : "1"}</span><span>Candidate Info</span></div><div class="step-line"></div>
          <div class="step ${s === 2 ? "active" : s > 2 ? "done" : ""}"><span class="step-num">${s > 2 ? "✓" : "2"}</span><span>Resume &amp; Details</span></div><div class="step-line"></div>
          <div class="step ${s === 3 ? "active" : ""}"><span class="step-num">3</span><span>Review &amp; Submit</span></div>
        </div>
        ${stepHtml}
      </div>`;
    return renderAppShell("CANDIDATE", body, `Apply for ${j.title}`, `${j.code} · ${j.location} (${j.mode})`);
  }

  /* ========================================================================
     SCREEN 07: RECRUITER DASHBOARD (All 9 Master Rule KPIs + 7-Stage Funnel)
     ======================================================================== */
  function viewRecDash() {
    const apps = state.applications;
    const totalJobs = state.jobs.length;
    const activeJobs = state.jobs.filter((j) => j.status === "PUBLISHED").length;
    const countStage = (k) => apps.filter((a) => a.stage === k).length;
    const maxCount = Math.max(1, ...STAGES.map((s) => countStage(s.key)));
    const upcomingInts = state.interviews.filter((i) => i.status === "SCHEDULED");

    const body = `
      <div class="grid-4 mb-3">
        <div class="card kpi-card"><div class="kpi-label">Total Job Postings</div><div class="kpi-value">${totalJobs}</div><div class="kpi-meta">${totalJobs - activeJobs} closed/draft</div></div>
        <div class="card kpi-card"><div class="kpi-label">Active Job Openings</div><div class="kpi-value">${activeJobs}</div><div class="kpi-meta">Accepting applications</div></div>
        <div class="card kpi-card clickable" data-filter-pipe=""><div class="kpi-label">Total Applications</div><div class="kpi-value">${apps.length}</div><div class="kpi-meta">Across all roles</div></div>
        <div class="card kpi-card clickable" data-filter-pipe="UNDER_REVIEW"><div class="kpi-label">Under Review</div><div class="kpi-value">${countStage("UNDER_REVIEW")}</div><div class="kpi-meta">Pending screening</div></div>
      </div>
      <div class="grid-4 mb-4">
        <div class="card kpi-card clickable" data-filter-pipe="SHORTLISTED"><div class="kpi-label">Shortlisted Candidates</div><div class="kpi-value">${countStage("SHORTLISTED")}</div><div class="kpi-meta">Ready to schedule</div></div>
        <div class="card kpi-card clickable" data-go="interviews"><div class="kpi-label">Scheduled Interviews</div><div class="kpi-value">${upcomingInts.length}</div><div class="kpi-meta">Active upcoming</div></div>
        <div class="card kpi-card clickable" data-filter-pipe="SELECTED"><div class="kpi-label">Selected Candidates</div><div class="kpi-value" style="color:var(--color-success)">${countStage("SELECTED")}</div><div class="kpi-meta">Final selection</div></div>
        <div class="card kpi-card clickable" data-filter-pipe="REJECTED"><div class="kpi-label">Rejected Applications</div><div class="kpi-value" style="color:var(--color-danger)">${countStage("REJECTED")}</div><div class="kpi-meta">With reason code</div></div>
      </div>

      <div class="grid-main-side">
        <div class="card">
          <div class="card-title"><span>Stage-Wise Recruitment Statistics (7 SRS Stages)</span><button class="btn btn-ghost btn-sm" data-go="pipeline">Open Pipeline →</button></div>
          ${STAGES.map((st) => {
            const c = countStage(st.key);
            const pct = Math.round((c / maxCount) * 100);
            return `<div class="funnel-row" data-filter-pipe="${st.key}">
              <span class="text-sm" style="font-weight:500">${st.label}</span>
              <div class="funnel-bar-bg"><div class="funnel-bar-fill" style="width:${pct}%;background:${st.bar}"></div></div>
              <strong style="text-align:right;font-variant-numeric:tabular-nums">${c}</strong>
            </div>`;
          }).join("")}
        </div>

        <div class="card">
          <div class="card-title"><span>Upcoming Interviews</span><button class="btn btn-ghost btn-sm" data-go="interviews">Manage →</button></div>
          ${upcomingInts.map((i) => `
            <div style="padding:10px 0;border-bottom:1px solid var(--color-border)">
              <div style="font-weight:600">${esc(i.candidate)}</div>
              <div class="text-sm text-secondary">${esc(i.round)} · ${esc(i.jobTitle)}</div>
              <div class="text-sm text-muted mt-2" style="margin-top:3px">${esc(i.date)} ${esc(i.time)} IST · ${esc(i.mode)}</div>
            </div>`).join("")}
        </div>
      </div>

      <div class="card mt-4">
        <div class="card-title"><span>Recent Application Activity</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Candidate</th><th>Position</th><th>Applied</th><th>Stage</th><th>Action</th></tr></thead>
            <tbody>
              ${apps.slice(0, 5).map((a) => `
                <tr>
                  <td><strong>${esc(a.candidate)}</strong><div class="text-sm text-muted">${esc(a.email)}</div></td>
                  <td>${esc(a.jobTitle)}</td>
                  <td class="text-secondary">${esc(a.appliedAt)}</td>
                  <td><span class="badge ${stageMeta(a.stage).badge}">${stageMeta(a.stage).label}</span></td>
                  <td><button class="btn btn-secondary btn-sm" data-open-app="${a.id}">Review</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
    return renderAppShell("RECRUITER", body, "Recruiter Dashboard", "Live overview across all 9 required KPIs & 7 recruitment stages.",
      `<button class="btn btn-secondary" data-toast="Job creation modal mapped to POST /api/v1/jobs">+ Create Job</button><button class="btn btn-primary" data-go="interviews">Schedule Interview</button>`);
  }

  /* ========================================================================
     SCREEN 08: CANDIDATE MANAGEMENT PIPELINE (7 Stages + Board/List Toggle)
     ======================================================================== */
  function viewPipeline() {
    const f = state.pipeFilters;
    let list = [...state.applications];
    if (f.q) list = list.filter((a) => `${a.candidate} ${a.email} ${a.skills.join(" ")}`.toLowerCase().includes(f.q.toLowerCase()));
    if (f.jobId) list = list.filter((a) => a.jobId === f.jobId);
    if (f.stage) list = list.filter((a) => a.stage === f.stage);

    const viewContent = f.view === "board"
      ? `<div class="kanban-wrap">
          ${STAGES.map((st) => {
            const colApps = list.filter((a) => a.stage === st.key);
            return `<div class="kanban-col">
              <div class="kanban-col-head"><span>${st.label}</span><span class="kanban-count">${colApps.length}</span></div>
              ${colApps.length === 0 ? `<div class="kanban-empty">No candidates</div>` : colApps.map((a) => `
                <div class="cand-card" data-open-app="${a.id}">
                  <div class="flex items-center gap-2 mb-2">
                    <div class="avatar slate" style="width:28px;height:28px;font-size:11px">${esc(a.initials)}</div>
                    <div style="min-width:0"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.candidate)}</div><div class="text-muted" style="font-size:11px">${esc(a.exp)}</div></div>
                  </div>
                  <div class="text-sm text-secondary mb-2">${esc(a.jobTitle)}</div>
                  <div class="chips-row mb-2">${a.skills.slice(0, 2).map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
                  <div class="flex justify-between items-center text-muted" style="font-size:11px"><span>${esc(a.appliedAt)}</span><span style="color:var(--color-primary-700);font-weight:600">Inspect →</span></div>
                </div>`).join("")}
            </div>`;
          }).join("")}
        </div>`
      : `<div class="card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Candidate</th><th>Job Opening</th><th>Skills</th><th>Stage</th><th>Resume</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((a) => `<tr>
              <td><strong>${esc(a.candidate)}</strong><div class="text-sm text-muted">${esc(a.email)}</div></td>
              <td>${esc(a.jobTitle)}</td>
              <td><div class="chips-row">${a.skills.slice(0, 2).map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div></td>
              <td><span class="badge ${stageMeta(a.stage).badge}">${stageMeta(a.stage).label}</span></td>
              <td><button class="btn btn-ghost btn-sm" data-toast="Signed download URL generated (≤300s) for ${esc(a.resume)}">${esc(a.resume)}</button></td>
              <td><button class="btn btn-secondary btn-sm" data-open-app="${a.id}">Manage</button></td>
            </tr>`).join("")}
          </tbody>
        </table></div></div>`;

    const body = `
      <div class="alert alert-info">Showing all <strong>7 canonical SRS stages</strong> (including <em>Interview Completed</em> per <code>HIRETRACK_MASTER_RULES.md §3.E</code>). Click any card to inspect resume, notes, history, and move stages.</div>
      <div class="card mb-3" style="padding:14px">
        <div class="flex flex-wrap gap-2 items-center justify-between">
          <div class="flex flex-wrap gap-2" style="flex:1">
            <input id="pfQ" class="input" style="max-width:240px;height:34px" placeholder="Search candidate / skill..." value="${esc(f.q)}" />
            <select id="pfJob" class="select" style="max-width:210px;height:34px"><option value="">All Jobs</option>${state.jobs.map((j) => `<option value="${j.id}" ${f.jobId === j.id ? "selected" : ""}>${esc(j.title)}</option>`).join("")}</select>
            <select id="pfStage" class="select" style="max-width:190px;height:34px"><option value="">All 7 Stages</option>${STAGES.map((s) => `<option value="${s.key}" ${f.stage === s.key ? "selected" : ""}>${s.label}</option>`).join("")}</select>
          </div>
          <div class="tabs">
            <button class="tab-btn ${f.view === "board" ? "active" : ""}" data-pipe-view="board">Board</button>
            <button class="tab-btn ${f.view === "list" ? "active" : ""}" data-pipe-view="list">Table</button>
          </div>
        </div>
      </div>
      ${viewContent}`;
    return renderAppShell("RECRUITER", body, "Candidate Management Pipeline", `${list.length} candidate application${list.length === 1 ? "" : "s"} shown.`);
  }

  /* ========================================================================
     SCREEN 09: INTERVIEW SCHEDULING
     ======================================================================== */
  function viewInterviews() {
    const preApp = state.selectedAppId || state.applications[0].id;
    const calDays = Array.from({ length: 31 }, (_, i) => i + 1);
    const body = `
      <div class="grid-main-side">
        <div>
          <div class="flex justify-between items-center mb-3 flex-wrap gap-2">
            <div class="tabs">
              <button class="tab-btn ${state.interviewView === "list" ? "active" : ""}" data-int-view="list">Upcoming List</button>
              <button class="tab-btn ${state.interviewView === "calendar" ? "active" : ""}" data-int-view="calendar">Calendar (Dec 2026)</button>
            </div>
            <span class="text-sm text-secondary">${state.interviews.length} scheduled records</span>
          </div>

          ${state.interviewView === "calendar" ? `
          <div class="card">
            <div class="cal-grid">
              ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="cal-dow">${d}</div>`).join("")}
              <div class="cal-cell muted"></div><div class="cal-cell muted"></div>
              ${calDays.map((day) => {
                const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
                const evs = state.interviews.filter((i) => i.date === dateStr);
                return `<div class="cal-cell ${day === 23 ? "today" : ""}"><strong>${day}</strong>${evs.map((e) => `<div class="cal-event" title="${esc(e.candidate)} - ${esc(e.round)}">${esc(e.time)} ${esc(e.candidate.split(" ")[0])}</div>`).join("")}</div>`;
              }).join("")}
            </div>
          </div>` : `
          <div style="display:grid;gap:12px">
            ${state.interviews.map((i) => `
              <div class="card">
                <div class="flex justify-between items-start flex-wrap gap-2 mb-2">
                  <div>
                    <div style="font-weight:700;font-size:15px">${esc(i.candidate)} — ${esc(i.round)}</div>
                    <div class="text-sm text-secondary">${esc(i.jobTitle)} · Interviewer: ${esc(i.interviewer)}</div>
                  </div>
                  <span class="badge ${i.status === "COMPLETED" ? "badge-success" : i.status === "CANCELLED" ? "badge-danger" : "badge-warning"}">${i.status}</span>
                </div>
                <div class="text-sm text-secondary mb-3">${esc(i.date)} at <strong>${esc(i.time)}</strong> (${esc(i.tz)}) · <strong>${esc(i.mode)}</strong> · ${esc(i.link)}</div>
                <div class="flex flex-wrap gap-2">
                  ${i.status !== "COMPLETED" && i.status !== "CANCELLED" ? `
                    <button class="btn btn-secondary btn-sm" data-int-complete="${i.id}">Mark Completed</button>
                    <button class="btn btn-secondary btn-sm" data-toast="Reschedule picker opened for ${esc(i.candidate)}">Reschedule</button>
                    <button class="btn btn-danger btn-sm" data-int-cancel="${i.id}">Cancel</button>` : `<span class="text-sm text-muted">No further actions required.</span>`}
                </div>
              </div>`).join("")}
          </div>`}
        </div>

        <aside class="card" style="height:fit-content">
          <h3 style="margin-top:0">Schedule Interview</h3>
          <div id="conflictBanner"></div>
          <form id="scheduleForm">
            <div class="field"><label class="field-label" for="schApp">Candidate / Role <span class="req">*</span></label>
              <select id="schApp" class="select">${state.applications.map((a) => `<option value="${a.id}" ${a.id === preApp ? "selected" : ""}>${esc(a.candidate)} — ${esc(a.jobTitle)}</option>`).join("")}</select>
            </div>
            <div class="field"><label class="field-label" for="schRound">Interview Round <span class="req">*</span></label><input id="schRound" class="input" value="Technical Round 2" required /></div>
            <div class="form-row">
              <div class="field"><label class="field-label" for="schDate">Date <span class="req">*</span></label><input id="schDate" class="input" type="date" value="2026-12-28" required /></div>
              <div class="field"><label class="field-label" for="schTime">Time (IST) <span class="req">*</span></label><input id="schTime" class="input" type="time" value="10:30" required /></div>
            </div>
            <div class="form-row">
              <div class="field"><label class="field-label" for="schMode">Mode <span class="req">*</span></label><select id="schMode" class="select"><option>VIDEO</option><option>IN_PERSON</option><option>PHONE</option></select></div>
              <div class="field"><label class="field-label" for="schInt">Interviewer <span class="req">*</span></label><select id="schInt" class="select"><option>Siddharth Rao (HM)</option><option>Kavya Menon (Tech Lead)</option><option>Aarav Mehta (Recruiter)</option></select></div>
            </div>
            <div class="field"><label class="field-label" for="schLink">Meeting Link / Location <span class="req">*</span></label><input id="schLink" class="input" value="https://meet.example.com/ht-round2" required /></div>
            <button type="submit" class="btn btn-primary btn-block">Confirm &amp; Schedule</button>
            <div class="text-sm text-muted mt-2">UTC stored in DB with explicit IANA timezone (BR-11). Overlapping interviewer slot shows soft warning (DEC-07).</div>
          </form>
        </aside>
      </div>`;
    return renderAppShell("RECRUITER", body, "Interview Scheduling", "Coordinate dates, modes, interviewers, rescheduling & cancellations.");
  }

  /* ========================================================================
     OVERLAYS (CANDIDATE DRAWER, MODALS, MOBILE MENU)
     ======================================================================== */
  function renderOverlay() {
    const root = document.getElementById("overlayRoot");
    if (state.drawerOpen && state.selectedAppId) {
      const a = state.applications.find((x) => x.id === state.selectedAppId);
      if (!a) { root.innerHTML = ""; return; }
      const sm = stageMeta(a.stage);
      root.innerHTML = `
        <div class="overlay drawer-mode" data-close-overlay>
          <div class="drawer" onclick="event.stopPropagation()">
            <div class="flex justify-between items-start mb-3">
              <div>
                <h2 style="margin:0;font-size:19px">${esc(a.candidate)}</h2>
                <div class="text-sm text-secondary">${esc(a.email)} · ${esc(a.phone)}</div>
              </div>
              <button class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
            </div>
            <div class="flex gap-2 items-center flex-wrap mb-3">
              <span class="badge ${sm.badge}">${sm.label}</span>
              <span class="text-sm text-muted">${esc(a.jobTitle)} · ${esc(a.exp)}</span>
            </div>
            <div class="chips-row mb-3">${a.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
            <div class="flex gap-2 mb-4">
              <button class="btn btn-secondary btn-sm" style="flex:1" data-toast="Signed download URL generated (≤300s) for ${esc(a.resume)}">Download Resume</button>
              <button class="btn btn-primary btn-sm" style="flex:1" data-schedule-from="${a.id}">Schedule Interview</button>
            </div>
            <hr class="divider" />
            <div class="field">
              <label class="field-label" for="moveStageSelect">Move Pipeline Stage (7 SRS Stages)</label>
              <select id="moveStageSelect" class="select">${STAGES.map((s) => `<option value="${s.key}" ${a.stage === s.key ? "selected" : ""}>${s.label}</option>`).join("")}</select>
            </div>
            <div class="field" id="rejReasonWrap" style="display:none">
              <label class="field-label" for="rejReason">Rejection Reason Code <span class="req">*</span> (Internal Only)</label>
              <select id="rejReason" class="select"><option value="">Select reason...</option>${REJECTION_CODES.map((c) => `<option>${c}</option>`).join("")}</select>
            </div>
            <button class="btn btn-primary btn-sm btn-block mb-4" data-save-stage="${a.id}">Update Stage</button>

            <h3>Internal Recruiter Notes <span class="badge badge-warning">Hidden from Candidate</span></h3>
            ${a.notes.length ? a.notes.map((n) => `<div class="card mb-2" style="padding:10px;background:var(--color-bg-canvas);font-size:13px">${esc(n)}</div>`).join("") : `<div class="text-sm text-muted mb-2">No notes yet.</div>`}
            <div class="flex gap-2 mb-4">
              <input id="newNoteInput" class="input" style="height:34px" placeholder="Add internal note..." />
              <button class="btn btn-secondary btn-sm" data-add-note="${a.id}">Add</button>
            </div>

            <h3>Immutable Stage History</h3>
            ${a.history.map((h) => `<div class="timeline-item"><div style="font-weight:600;font-size:13px">${h.from ? `${esc(h.from)} → ` : ""}${esc(h.to)}</div><div class="text-muted text-sm">${esc(h.at)} · ${esc(h.by)}</div></div>`).join("")}
          </div>
        </div>`;
      return;
    }

    if (state.modal) {
      root.innerHTML = `<div class="overlay" data-close-overlay><div class="modal" onclick="event.stopPropagation()">${state.modal}</div></div>`;
      return;
    }

    if (state.mobileMenuOpen) {
      root.innerHTML = `
        <div class="overlay drawer-mode" style="justify-content:flex-start" data-close-overlay>
          <div class="drawer" style="max-width:270px" onclick="event.stopPropagation()">
            <div class="flex justify-between items-center mb-3"><div class="logo-row" style="padding:0"><span class="logo-mark">H</span><span>HireTrack</span></div><button class="btn btn-ghost btn-sm" data-close-overlay>✕</button></div>
            ${SCREENS.map((s) => `<button class="nav-item ${state.screen === s.id ? "active" : ""}" data-go="${s.id}">${s.label}</button>`).join("")}
          </div>
        </div>`;
      return;
    }
    root.innerHTML = "";
  }

  /* ========================================================================
     RENDER & EVENT WIRING
     ======================================================================== */
  function render() {
    renderNavBar();
    const frame = document.getElementById("protoFrame");
    frame.className = `proto-frame ${state.viewport}`;
    const root = document.getElementById("appRoot");
    const map = {
      "login": viewLogin,
      "register": viewRegister,
      "cand-dash": viewCandDash,
      "jobs": viewJobs,
      "job-detail": viewJobDetail,
      "apply": viewApply,
      "rec-dash": viewRecDash,
      "pipeline": viewPipeline,
      "interviews": viewInterviews
    };
    root.innerHTML = (map[state.screen] || viewLogin)();
    renderOverlay();
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", (e) => {
      e.preventDefault();
      state.mobileMenuOpen = false;
      state.applySubmittedRef = null;
      go(el.dataset.go);
    }));
    document.querySelectorAll("[data-reset-state]").forEach((el) => el.addEventListener("click", () => {
      state.uiState = "default";
      document.getElementById("stateSelect").value = "default";
      render();
    }));
    document.querySelectorAll("[data-toast]").forEach((el) => el.addEventListener("click", () => toast(el.dataset.toast, "info")));
    document.querySelectorAll("[data-open-mobile-nav]").forEach((el) => el.addEventListener("click", () => { state.mobileMenuOpen = true; renderOverlay(); bindOverlayEvents(); }));
    document.querySelectorAll("[data-open-notifs]").forEach((el) => el.addEventListener("click", () => {
      state.modal = `<div class="flex justify-between items-center mb-3"><h2 style="margin:0">Notifications</h2><button class="btn btn-ghost btn-sm" data-close-overlay>✕</button></div>` +
        state.notifications.map((n) => `<div style="padding:10px 0;border-bottom:1px solid var(--color-border)"><strong>${n.unread ? "● " : ""}${esc(n.title)}</strong><div class="text-sm text-secondary mt-2" style="margin-top:2px">${esc(n.msg)}</div><div class="text-sm text-muted">${esc(n.time)}</div></div>`).join("") +
        `<div class="mt-3"><button class="btn btn-secondary btn-sm" data-mark-all-read>Mark all read</button></div>`;
      renderOverlay();
      bindOverlayEvents();
    }));
    document.querySelectorAll("[data-mark-all-read]").forEach((el) => el.addEventListener("click", () => {
      state.notifications.forEach((n) => (n.unread = false));
      state.modal = null;
      toast("All notifications marked as read.", "success");
      render();
    }));
    document.querySelectorAll("[data-toggle-pw]").forEach((el) => el.addEventListener("click", () => {
      const inp = document.getElementById(el.dataset.togglePw);
      if (!inp) return;
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      el.textContent = show ? "Hide" : "Show";
    }));
    document.querySelectorAll("[data-forgot-pw]").forEach((el) => el.addEventListener("click", (e) => {
      e.preventDefault();
      state.modal = `<h2 style="margin:0 0 8px">Password Reset</h2><p class="text-secondary">Per <strong>FR-AUTH-05 / DEC-06</strong>, self-service email resets activate once an email provider is connected. In MVP baseline, contact your System Administrator for a secure one-time password reset.</p><div class="flex justify-between mt-4"><span></span><button class="btn btn-primary" data-close-overlay>Got it</button></div>`;
      renderOverlay();
      bindOverlayEvents();
    }));

    // Login
    const loginForm = document.getElementById("loginForm");
    if (loginForm) loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const pass = document.getElementById("loginPass").value;
      document.getElementById("loginEmailErr").textContent = !email.includes("@") ? "Enter a valid email address." : "";
      document.getElementById("loginPassErr").textContent = pass.length < 6 ? "Password is required." : "";
      if (!email.includes("@") || pass.length < 6) return;
      toast("Signed in (simulated Auth cookie session).", "success");
      go(email.includes("recruiter") || email.includes("hr") ? "rec-dash" : "cand-dash");
    });

    // Register
    const regForm = document.getElementById("regForm");
    if (regForm) regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const pass = document.getElementById("regPass").value;
      const conf = document.getElementById("regConfirm").value;
      const terms = document.getElementById("regTerms").checked;
      document.getElementById("regNameErr").textContent = name.length < 2 ? "Full name is required." : ""; if (name.length < 2) ok = false;
      document.getElementById("regEmailErr").textContent = !email.includes("@") ? "Valid email is required." : ""; if (!email.includes("@")) ok = false;
      document.getElementById("regPhoneErr").textContent = phone.length < 7 ? "Valid phone number is required." : ""; if (phone.length < 7) ok = false;
      const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pass);
      document.getElementById("regPassErr").textContent = !strong ? "Use 8+ chars with upper, lower, digit & symbol." : ""; if (!strong) ok = false;
      document.getElementById("regConfirmErr").textContent = pass !== conf ? "Passwords do not match." : ""; if (pass !== conf) ok = false;
      document.getElementById("regTermsErr").textContent = !terms ? "You must accept the privacy notice." : ""; if (!terms) ok = false;
      if (!ok) return;
      toast("Candidate account created (APPLICANT role).", "success");
      go("cand-dash");
    });

    // Register file validation
    const regFile = document.getElementById("regFile");
    if (regFile) regFile.addEventListener("change", (e) => {
      const f = e.target.files[0]; const err = document.getElementById("regFileErr");
      if (!f) { err.textContent = ""; return; }
      if (!/\.(pdf|docx)$/i.test(f.name)) { err.textContent = "Unsupported file type. Upload PDF or DOCX only (HTTP 415)."; e.target.value = ""; return; }
      if (f.size === 0 || f.size > 5 * 1024 * 1024) { err.textContent = "File must be between 1 byte and 5 MB (HTTP 413)."; e.target.value = ""; return; }
      err.textContent = ""; toast(`Resume selected: ${f.name}`, "success");
    });

    // Jobs actions
    document.querySelectorAll("[data-view-job]").forEach((el) => el.addEventListener("click", (e) => {
      e.preventDefault();
      state.selectedJobId = el.dataset.viewJob;
      if (!state.recentlyViewed.includes(state.selectedJobId)) state.recentlyViewed.unshift(state.selectedJobId);
      go("job-detail");
    }));
    document.querySelectorAll("[data-apply-job]").forEach((el) => el.addEventListener("click", () => {
      state.selectedJobId = el.dataset.applyJob;
      state.applyStep = 1;
      state.applySubmittedRef = null;
      go("apply");
    }));
    document.querySelectorAll("[data-save-job]").forEach((el) => el.addEventListener("click", () => {
      const id = el.dataset.saveJob;
      if (state.savedJobs.has(id)) { state.savedJobs.delete(id); toast("Removed from saved jobs."); }
      else { state.savedJobs.add(id); toast("Job saved (prototype local state).", "success"); }
      render();
    }));

    // Job filters (preserve input focus across re-render)
    const bindJobFilter = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(el.tagName === "INPUT" ? "input" : "change", (e) => {
        const pos = e.target.selectionStart;
        state.jobFilters[key] = e.target.value;
        render();
        const next = document.getElementById(id);
        if (next && next.tagName === "INPUT") { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      });
    };
    bindJobFilter("jfQ", "q"); bindJobFilter("jfLoc", "location"); bindJobFilter("jfType", "type"); bindJobFilter("jfDept", "dept"); bindJobFilter("jfSort", "sort");
    document.querySelectorAll("[data-clear-job-filters]").forEach((el) => el.addEventListener("click", () => {
      state.jobFilters = { q: "", location: "", type: "", exp: "", dept: "", sort: "newest" }; render();
    }));

    // Apply steps
    document.querySelectorAll("[data-apply-step]").forEach((el) => el.addEventListener("click", () => {
      const cover = document.getElementById("applyCover"); if (cover) state.applyDraft.coverLetter = cover.value;
      const notice = document.getElementById("applyNotice"); if (notice) state.applyDraft.notice = notice.value;
      const port = document.getElementById("applyPort"); if (port) state.applyDraft.portfolio = port.value;
      state.applyStep = Number(el.dataset.applyStep); render();
    }));
    const applyFile = document.getElementById("applyFile");
    if (applyFile) applyFile.addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const okExt = /\.(pdf|docx)$/i.test(f.name);
      const okSize = f.size > 0 && f.size <= 5 * 1024 * 1024;
      const err = document.getElementById("applyFileErr");
      if (!okExt) { err.textContent = "Unsupported format. Upload PDF or DOCX only (HTTP 415)."; return; }
      if (!okSize) { err.textContent = "File exceeds 5 MB limit (HTTP 413)."; return; }
      err.textContent = ""; state.applyDraft.resumeName = f.name; render();
    });
    document.querySelectorAll("[data-submit-application]").forEach((el) => el.addEventListener("click", () => {
      const jobId = el.dataset.submitApplication;
      const job = state.jobs.find((x) => x.id === jobId);
      if (state.applications.some((a) => a.jobId === jobId && a.email === "priya.sharma@example.com")) {
        toast("Duplicate application blocked (HTTP 409 Conflict).", "error"); return;
      }
      const ref = `HT-APP-${String(state.applications.length + 101)}`;
      state.applications.unshift({
        id: ref.toLowerCase(), candidate: "Priya Sharma", initials: "PS", email: "priya.sharma@example.com", phone: "+91 98765 43210",
        jobId, jobTitle: job.title, stage: "APPLIED", appliedAt: "2026-12-23", exp: "4 yrs", skills: job.skills.slice(0, 3),
        resume: state.applyDraft.resumeName, notes: [], history: [{ from: null, to: "APPLIED", by: "System", at: "2026-12-23" }], rejectionCode: ""
      });
      state.applySubmittedRef = ref;
      toast("Application submitted successfully!", "success");
      render();
    }));

    // Recruiter dashboard & pipeline
    document.querySelectorAll("[data-filter-pipe]").forEach((el) => el.addEventListener("click", () => {
      state.pipeFilters.stage = el.dataset.filterPipe; go("pipeline");
    }));
    const bindPF = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(el.tagName === "INPUT" ? "input" : "change", (e) => {
        const pos = e.target.selectionStart;
        state.pipeFilters[key] = e.target.value;
        render();
        const next = document.getElementById(id);
        if (next && next.tagName === "INPUT") { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      });
    };
    bindPF("pfQ", "q"); bindPF("pfJob", "jobId"); bindPF("pfStage", "stage");
    document.querySelectorAll("[data-pipe-view]").forEach((el) => el.addEventListener("click", () => { state.pipeFilters.view = el.dataset.pipeView; render(); }));
    document.querySelectorAll("[data-open-app]").forEach((el) => el.addEventListener("click", () => {
      state.selectedAppId = el.dataset.openApp; state.drawerOpen = true; renderOverlay(); bindOverlayEvents();
    }));

    // Interviews
    document.querySelectorAll("[data-int-view]").forEach((el) => el.addEventListener("click", () => { state.interviewView = el.dataset.intView; render(); }));
    document.querySelectorAll("[data-int-complete]").forEach((el) => el.addEventListener("click", () => {
      const iv = state.interviews.find((x) => x.id === el.dataset.intComplete);
      if (iv) { iv.status = "COMPLETED"; toast("Interview marked COMPLETED.", "success"); render(); }
    }));
    document.querySelectorAll("[data-int-cancel]").forEach((el) => el.addEventListener("click", () => {
      const iv = state.interviews.find((x) => x.id === el.dataset.intCancel);
      if (!iv) return;
      state.modal = `<h2 style="margin:0 0 8px">Cancel Interview</h2><p class="text-secondary">Provide a cancellation reason for <strong>${esc(iv.candidate)}</strong> (${esc(iv.round)}).</p>
        <div class="field"><label class="field-label">Reason <span class="req">*</span></label><textarea id="cancelReasonTxt" class="textarea" placeholder="e.g., Interviewer unavailable — rescheduling"></textarea><span class="field-error" id="cancelErr"></span></div>
        <div class="flex gap-2 justify-between"><button class="btn btn-secondary" data-close-overlay>Keep Scheduled</button><button class="btn btn-danger" id="confirmCancelBtn">Confirm Cancel</button></div>`;
      renderOverlay(); bindOverlayEvents();
      document.getElementById("confirmCancelBtn").addEventListener("click", () => {
        const r = document.getElementById("cancelReasonTxt").value.trim();
        if (!r) { document.getElementById("cancelErr").textContent = "Cancellation reason is required."; return; }
        iv.status = "CANCELLED"; state.modal = null; toast("Interview cancelled & participants notified.", "warning"); render();
      });
    }));

    // Schedule interview form with live soft conflict detection (DEC-07)
    const schForm = document.getElementById("scheduleForm");
    if (schForm) {
      const checkConflict = () => {
        const d = document.getElementById("schDate").value;
        const t = document.getElementById("schTime").value;
        const intr = document.getElementById("schInt").value;
        const hit = state.interviews.find((i) => i.status === "SCHEDULED" && i.date === d && i.time === t && i.interviewer === intr);
        document.getElementById("conflictBanner").innerHTML = hit
          ? `<div class="alert alert-warning"><strong>Soft Conflict Warning (DEC-07):</strong> ${esc(intr)} already has an interview with ${esc(hit.candidate)} on ${esc(d)} at ${esc(t)}. You may still override.</div>` : "";
      };
      ["schDate", "schTime", "schInt"].forEach((id) => document.getElementById(id).addEventListener("change", checkConflict));
      checkConflict();
      schForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const app = state.applications.find((a) => a.id === document.getElementById("schApp").value);
        state.interviews.unshift({
          id: `int-${Date.now()}`, appId: app.id, candidate: app.candidate, jobTitle: app.jobTitle,
          round: document.getElementById("schRound").value, date: document.getElementById("schDate").value,
          time: document.getElementById("schTime").value, tz: "Asia/Kolkata",
          mode: document.getElementById("schMode").value, link: document.getElementById("schLink").value,
          interviewer: document.getElementById("schInt").value, status: "SCHEDULED"
        });
        if (["APPLIED", "UNDER_REVIEW", "SHORTLISTED"].includes(app.stage)) app.stage = "INTERVIEW_SCHEDULED";
        toast(`Interview scheduled for ${app.candidate}!`, "success");
        render();
      });
    }

    bindOverlayEvents();
  }

  function bindOverlayEvents() {
    document.querySelectorAll("[data-close-overlay]").forEach((el) => el.addEventListener("click", () => {
      state.drawerOpen = false; state.modal = null; state.mobileMenuOpen = false; renderOverlay();
    }));
    document.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", (e) => {
      e.preventDefault(); state.mobileMenuOpen = false; go(el.dataset.go);
    }));
    document.querySelectorAll("[data-mark-all-read]").forEach((el) => el.addEventListener("click", () => {
      state.notifications.forEach((n) => (n.unread = false)); state.modal = null; toast("All notifications marked read.", "success"); render();
    }));
    document.querySelectorAll("[data-toast]").forEach((el) => el.addEventListener("click", () => toast(el.dataset.toast, "info")));
    document.querySelectorAll("[data-schedule-from]").forEach((el) => el.addEventListener("click", () => {
      state.selectedAppId = el.dataset.scheduleFrom; state.drawerOpen = false; go("interviews");
    }));
    const mv = document.getElementById("moveStageSelect");
    if (mv) {
      const syncRej = () => { document.getElementById("rejReasonWrap").style.display = mv.value === "REJECTED" ? "block" : "none"; };
      mv.addEventListener("change", syncRej);
      syncRej();
    }
    document.querySelectorAll("[data-save-stage]").forEach((el) => el.addEventListener("click", () => {
      const a = state.applications.find((x) => x.id === el.dataset.saveStage);
      const next = document.getElementById("moveStageSelect").value;
      if (next === "REJECTED") {
        const code = document.getElementById("rejReason").value;
        if (!code) { toast("Rejection reason code is required (BR-10).", "error"); return; }
        a.rejectionCode = code;
      }
      if (next !== a.stage) {
        a.history.push({ from: a.stage, to: next, by: "Aarav Mehta", at: "2026-12-23" });
        a.stage = next;
        toast(`Moved ${a.candidate} to ${stageMeta(next).label}.`, "success");
      }
      render();
    }));
    document.querySelectorAll("[data-add-note]").forEach((el) => el.addEventListener("click", () => {
      const a = state.applications.find((x) => x.id === el.dataset.addNote);
      const txt = document.getElementById("newNoteInput").value.trim();
      if (!txt) return;
      a.notes.unshift(txt); toast("Internal note saved (hidden from candidate).", "success"); renderOverlay(); bindOverlayEvents();
    }));
  }

  // Toolbar controls
  document.getElementById("vpSelect").addEventListener("change", (e) => { state.viewport = e.target.value; render(); });
  document.getElementById("stateSelect").addEventListener("change", (e) => { state.uiState = e.target.value; render(); });

  render();
})();
