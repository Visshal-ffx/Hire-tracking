import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";
import { ErrorAlert } from "../components/ui/States";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (fullName.trim().length < 2) return setError("Full name must be at least 2 characters.");
    if (!email.includes("@")) return setError("Please enter a valid email address.");
    if (phone.trim().length < 7) return setError("Please enter a valid phone number.");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password)) {
      return setError("Password must be 8+ characters with uppercase, lowercase, number, and symbol.");
    }
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (!consent) return setError("Please accept the Privacy Notice & Terms to continue.");

    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirm_password: confirmPassword,
        privacy_consent: true,
      });
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 sm:p-8">
      <div className="w-full max-w-lg ht-card p-6 sm:p-8">
        <div className="flex items-center gap-2.5 font-bold text-slate-900 mb-4">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm text-white">
            H
          </span>
          HireTrack
        </div>
        <h1 className="text-xl font-bold text-slate-900">Create Candidate Account</h1>
        <p className="mt-1 text-sm text-slate-600">Public signup creates Candidate accounts only.</p>

        {error && <div className="mt-4"><ErrorAlert message={error} /></div>}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="fullName" className="ht-label">Full Name *</label>
            <input id="fullName" className="ht-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="ht-label">Email Address *</label>
              <input id="email" type="email" className="ht-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="phone" className="ht-label">Phone Number *</label>
              <input id="phone" type="tel" className="ht-input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="ht-label">Password *</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  className="ht-input pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="confirmPassword" className="ht-label">Confirm Password *</label>
              <input
                id="confirmPassword"
                type="password"
                className="ht-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-brand-700"
            />
            <span>I accept the Terms &amp; Privacy Notice consenting to recruitment data processing.</span>
          </label>
          <button type="submit" disabled={submitting} className="ht-btn-primary w-full py-2.5">
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
