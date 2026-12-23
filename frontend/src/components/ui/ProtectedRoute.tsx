import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LoadingSkeleton } from "./States";
import type { ReactNode } from "react";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (user.role !== "CANDIDATE") {
    return (
      <div className="mx-auto max-w-lg p-8">
        <div className="ht-card p-6 text-center">
          <h1 className="text-lg font-bold text-slate-900">Candidate Access Only</h1>
          <p className="mt-2 text-sm text-slate-600">
            This portal is reserved for Candidate accounts. You are signed in as{" "}
            <span className="font-semibold">{user.role}</span>.
          </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
