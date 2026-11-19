import { LogOut } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Authcontext";

export default function SeekerProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user || user.role !== "jobseeker") {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const profileFields = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Role", value: "Job Seeker" },
    { label: "ID", value: user.id },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
        <p className="text-sm font-semibold text-indigo-600">Job Seeker</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-2 text-slate-600">
          Your account information.
        </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </header>

      <section
        aria-label="Profile information"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <dl className="grid gap-5 sm:grid-cols-2">
          {profileFields.map(({ label, value }) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-sm font-medium text-slate-500">{label}</dt>
              <dd className="mt-1 break-words font-semibold text-slate-900">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}