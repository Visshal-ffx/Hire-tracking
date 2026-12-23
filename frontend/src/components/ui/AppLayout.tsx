import { Briefcase, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/jobs", label: "Browse Jobs", icon: Briefcase },
  { to: "/profile", label: "My Profile & Resume", icon: User },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-40 h-16 bg-white border-b border-slate-200">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to={user ? "/dashboard" : "/jobs"} className="flex items-center gap-2.5 font-bold text-slate-900">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">
                H
              </span>
              <span className="text-base tracking-tight">HireTrack</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
              {user
                ? NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? "bg-brand-50 text-brand-700"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </NavLink>
                  ))
                : (
                  <NavLink
                    to="/jobs"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                        isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
                      }`
                    }
                  >
                    <Briefcase className="h-4 w-4" />
                    Browse Jobs
                  </NavLink>
                )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm font-medium text-slate-700">{user.fullName}</span>
                <button type="button" onClick={handleLogout} className="ht-btn-secondary py-1.5 px-3 text-xs">
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="ht-btn-secondary py-1.5 px-3">
                  Sign In
                </Link>
                <Link to="/register" className="ht-btn-primary py-1.5 px-3">
                  Create Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-600"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pb-4 pt-2 space-y-1 shadow-md">
            {(user ? NAV_ITEMS : [{ to: "/jobs", label: "Browse Jobs", icon: Briefcase }]).map(
              ({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium ${
                      isActive ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              )
            )}
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              {user ? (
                <button type="button" onClick={handleLogout} className="ht-btn-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="ht-btn-secondary flex-1">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="ht-btn-primary flex-1">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        HireTrack Candidate Portal · Big Bucks Innovation
      </footer>
    </div>
  );
}
