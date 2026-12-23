import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api, ApiClientError } from "../lib/api";
import { ErrorAlert, SuccessAlert } from "../components/ui/States";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotErr, setForgotErr] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@") || !password) {
      setError("Please enter a valid email address and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setForgotErr("");
    setForgotMsg("");
    try {
      const res = await api.forgotPassword(forgotEmail.trim());
      setForgotMsg(res.data.message);
    } catch (err) {
      setForgotErr(err instanceof ApiClientError ? err.message : "Unable to process request.");
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      <div className="hidden lg:flex flex-col justify-between bg-slate-900 p-12 text-white">
        <div className="flex items-center gap-3 font-bold text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">H</span>
          HireTrack
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight leading-tight">
            Your next role, tracked clearly from application to selection.
          </h1>
          <p className="mt-4 text-slate-300 max-w-md">
            Browse verified openings, upload resumes securely, and follow real-time updates directly from the hiring
            team.
          </p>
        </div>
        <p className="text-xs text-slate-500">Big Bucks Innovation · Secure Role-Based ATS</p>
      </div>

      <div className="flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md ht-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">Sign in to HireTrack</h2>
          <p className="mt-1 text-sm text-slate-600">Access your candidate profile, applications, and interviews.</p>

          {error && <div className="mt-4"><ErrorAlert message={error} /></div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="ht-label">Email Address</label>
              <input
                id="email"
                type="email"
                className="ht-input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="ht-label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  className="ht-input pr-10"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link to="/jobs" className="font-medium text-brand-700 hover:underline">
                Browse open jobs →
              </Link>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(true);
                  setForgotEmail(email);
                }}
                className="font-medium text-slate-600 hover:text-brand-700"
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" disabled={submitting} className="ht-btn-primary w-full py-2.5">
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New candidate?{" "}
            <Link to="/register" className="font-semibold text-brand-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md ht-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Forgot Password</h3>
            <p className="text-sm text-slate-600">
              Enter your registered email to request password reset assistance.
            </p>
            {forgotMsg && <SuccessAlert message={forgotMsg} />}
            {forgotErr && <ErrorAlert message={forgotErr} />}
            <form onSubmit={handleForgot} className="space-y-3">
              <input
                type="email"
                className="ht-input"
                placeholder="you@example.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setForgotOpen(false)} className="ht-btn-secondary">
                  Close
                </button>
                <button type="submit" className="ht-btn-primary">
                  Request Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
