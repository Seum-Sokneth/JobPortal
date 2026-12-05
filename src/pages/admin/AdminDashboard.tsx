import { useEffect, useState } from "react";
import { AlertTriangle, BriefcaseBusiness, Building2, Search, Trash2, Users, X } from "lucide-react";
import { deleteCompany, getCompanies } from "../../service/companyService";
import { getDashboard } from "../../service/dashboardService";
import { deleteUser } from "../../service/adminService";
import type { Company } from "../../types/company";
import type {
  DashboardResponse,
  DashboardRole,
  DashboardUser,
} from "../../types/dashboard";

type UserFilter = "all" | "seeker" | "employer";

const filterRoles: Record<UserFilter, DashboardRole | undefined> = {
  all: undefined,
  seeker: "seeker",
  employer: "employer",
};

const cardIconStyles = {
  blue: "bg-blue-50 text-blue-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
};

type DeleteTarget =
  | { type: "user"; user: DashboardUser }
  | { type: "company"; company: Company };

export const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState<DashboardResponse["data"] | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeFilter, setActiveFilter] = useState<UserFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCurrentRequest = true;

    const loadDashboard = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [response, companyList] = await Promise.all([
          getDashboard({ role: filterRoles[activeFilter], page, per_page: 5 }),
          getCompanies(),
        ]);

        if (isCurrentRequest) {
          setDashboard(response.data);
          setCompanies(companyList);
        }
      } catch {
        if (isCurrentRequest) {
          setError("Could not load the admin dashboard. Please try again.");
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      isCurrentRequest = false;
    };
  }, [activeFilter, page]);

  const visibleUsers = (dashboard?.users.data ?? []).filter((user: DashboardUser) => {
    // Soft-deleted accounts may still be returned by the API; never show them in the UI.
    if (user.deleted_at || user.is_deleted) return false;
    // Admin accounts are not part of the user list shown to dashboard viewers.
    if (user.role === "admin") return false;
    const search = searchTerm.trim().toLowerCase();
    const company = companies.find((item) => item.employer_id === user.id);
    // The Companies tab represents actual company records, not every employer account.
    if (activeFilter === "employer" && !company) return false;
    return user.name.toLowerCase().includes(search)
      || user.email.toLowerCase().includes(search)
      || Boolean(user.seeker_profile?.fullname.toLowerCase().includes(search))
      || Boolean(user.seeker_profile?.email.toLowerCase().includes(search))
      || Boolean(company?.name.toLowerCase().includes(search));
  });

  const confirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "user") {
        const { user } = deleteTarget;
        await deleteUser(user.id);
        setDashboard((current) => {
          if (!current) return current;
          const remainingUsers = current.users.data.filter((item) => item.id !== user.id);
          return {
            ...current,
            // User deletion is a soft delete, so the all-records total stays the same.
            totals: current.totals,
            users: {
              ...current.users,
              data: remainingUsers,
              total: Math.max(0, current.users.total - 1),
              last_page: Math.max(1, Math.ceil(Math.max(0, current.users.total - 1) / current.users.per_page)),
            },
          };
        });
        setCompanies((current) => current.filter((company) => company.employer_id !== user.id));
      } else {
        const { company } = deleteTarget;
        await deleteCompany(company.id);
        setCompanies((current) => current.filter((item) => item.id !== company.id));
        setDashboard((current) => current ? {
          ...current,
          totals: { ...current.totals, companies: Math.max(0, current.totals.companies - 1) },
        } : current);
      }

      setError(null);
      setDeleteTarget(null);
    } catch {
      setError(deleteTarget.type === "user"
        ? "Could not delete the user. Please try again."
        : "Could not delete the company. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const changeFilter = (filter: UserFilter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  const cards = [
    { label: "Total Users", value: dashboard?.totals.users, icon: Users, color: "blue" },
    { label: "Companies", value: dashboard?.totals.companies, icon: Building2, color: "emerald" },
    { label: "Job Posts", value: dashboard?.totals.job_posts, icon: BriefcaseBusiness, color: "amber" },
  ] as const;

  return (
    <main className="min-h-screen bg-gray-50 p-3 font-sans sm:p-5 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-5 sm:space-y-8">
        <header>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">Admin Overview</h1>
          <p className="mt-1 text-gray-500">Monitor users, companies, and job posts.</p>
        </header>

        <section aria-label="Dashboard totals" className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {isLoading && value === undefined ? "…" : (value ?? 0).toLocaleString()}
                </p>
              </div>
              <div className={`rounded-xl p-3 ${cardIconStyles[color]}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-3 sm:p-6 md:flex-row md:items-center">
            <div className="flex w-full max-w-full overflow-x-auto rounded-xl bg-gray-100 p-1 sm:w-fit">
              {(["all", "seeker", "employer"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => changeFilter(filter)}
                  className={`min-w-max rounded-lg px-3 py-2 text-xs font-bold capitalize sm:px-4 ${activeFilter === filter ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
                >
                  {filter === "all" ? "All Users" : filter === "seeker" ? "Job Seekers" : "Companies"}
                </button>
              ))}
            </div>

            <label className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                placeholder="Search name or email"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 md:w-64"
              />
            </label>
          </div>

          {error && <p role="alert" className="p-6 text-sm text-rose-600">{error}</p>}

          <div className="space-y-3 p-3 md:hidden">
            {isLoading ? (
              <p className="py-8 text-center text-sm text-gray-500">Loading users...</p>
            ) : visibleUsers.length ? visibleUsers.map((user) => {
              const company = user.role === "employer" ? companies.find((item) => item.employer_id === user.id) : undefined;
              const seekerProfile = user.seeker_profile;
              return (
                <article key={user.id} className="rounded-xl border border-gray-100 p-4 shadow-sm">
                  <div className="flex min-w-0 items-start gap-3">
                    {seekerProfile?.profile_image_url ? (
                      <img src={seekerProfile.profile_image_url} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                    ) : company?.logo_url ? (
                      <img src={company.logo_url} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 font-semibold text-gray-500">{(seekerProfile?.fullname ?? company?.name ?? user.name).charAt(0).toUpperCase()}</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">{seekerProfile?.fullname ?? user.name}</p>
                      {company && <p className="truncate text-xs text-gray-500">{company.name}</p>}
                      <p className="mt-1 break-all text-sm text-gray-600">{seekerProfile?.email ?? user.email}</p>
                      <p className="mt-1 text-xs capitalize text-gray-500">{seekerProfile ? "Job seeker" : user.role === "employer" ? "Company" : user.role} · {new Date(user.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => {
                    setError(null);
                    setDeleteTarget(activeFilter === "employer" && company ? { type: "company", company } : { type: "user", user });
                  }} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100">
                    <Trash2 className="h-4 w-4" />{activeFilter === "employer" && company ? "Delete Company" : "Delete User"}
                  </button>
                </article>
              );
            }) : <p className="py-8 text-center text-sm text-gray-500">No users found.</p>}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500">
                  <th className="px-6 py-3">Name / Company</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Joined</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Loading users…</td></tr>
                ) : visibleUsers.length > 0 ? (
                  visibleUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/60">
                      {(() => {
                        const company = user.role === "employer"
                          ? companies.find((item) => item.employer_id === user.id)
                          : undefined;
                        const seekerProfile = user.seeker_profile;
                        return <>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {seekerProfile?.profile_image_url ? (
                                <img src={seekerProfile.profile_image_url} alt={`${seekerProfile.fullname} profile`} className="h-10 w-10 rounded-full border border-gray-100 object-cover" />
                              ) : company?.logo_url ? (
                                <img src={company.logo_url} alt={`${company.name} logo`} className="h-10 w-10 rounded-lg border border-gray-100 object-cover" />
                              ) : (
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 font-semibold text-gray-500">
                                  {(seekerProfile?.fullname ?? company?.name ?? user.name).charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-gray-900">{seekerProfile?.fullname ?? user.name}</p>
                                {company && <p className="text-xs text-gray-500">{company.name}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">{seekerProfile?.email ?? user.email}</td>
                          <td className="px-6 py-4 capitalize text-gray-600">{seekerProfile ? "seeker" : user.role === "employer" ? "Company" : user.role}</td>
                          <td className="px-6 py-4 text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setError(null);
                                setDeleteTarget(activeFilter === "employer" && company
                                  ? { type: "company", company }
                                  : { type: "user", user });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              aria-label={activeFilter === "employer" && company ? `Delete ${company.name}` : `Delete user ${user.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                              {activeFilter === "employer" && company ? "Delete Company" : "Delete User"}
                            </button>
                          </td>
                        </>;
                      })()}
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-col gap-3 border-t border-gray-100 px-3 py-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>
              {dashboard ? `Page ${dashboard.users.current_page} of ${dashboard.users.last_page} · ${activeFilter === "employer" ? visibleUsers.length : dashboard.users.total} ${activeFilter === "employer" ? "companies" : "users"}` : ""}
            </span>
            <div className="flex gap-2 self-end sm:self-auto">
              <button type="button" disabled={!dashboard || page <= 1 || isLoading} onClick={() => setPage((current) => current - 1)} className="min-h-10 rounded-lg border px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <button type="button" disabled={!dashboard || page >= dashboard.users.last_page || isLoading} onClick={() => setPage((current) => current + 1)} className="min-h-10 rounded-lg border px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </div>
          </footer>
        </section>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isDeleting) setDeleteTarget(null);
        }}>
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="delete-dialog-title" className="text-lg font-bold text-slate-900">
                  {deleteTarget.type === "user" ? "Delete user account?" : "Delete company?"}
                </h2>
                <p id="delete-dialog-description" className="mt-2 text-sm leading-6 text-slate-600">
                  {deleteTarget.type === "user"
                    ? `The account for ${deleteTarget.user.name} (${deleteTarget.user.email}) will be deactivated.`
                    : `${deleteTarget.company.name} will be permanently removed.`}
                </p>
                {error && <p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                aria-label="Close confirmation"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={isDeleting}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
