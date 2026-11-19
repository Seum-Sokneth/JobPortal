import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/Authcontext";
import { useJobs } from "../../context/JobContext";
import type { Job } from "../../types/job";
import { formatJobDate } from "../../utils/jobDate";

type JobFilter = "All" | "Pending" | "Approved" | "Rejected";

const filters: JobFilter[] = ["All", "Pending", "Approved", "Rejected"];

function getStatus(job: Job): NonNullable<Job["status"]> {
  return job.status ?? "pending";
}

function formatStatus(status: NonNullable<Job["status"]>): string {
  return status === "approved"
    ? "Published"
    : status === "pending"
      ? "Pending review"
      : "Rejected";
}

export default function ManageJob() {
  const { user } = useAuth();
  const { jobs, deleteJob } = useJobs();
  const [activeFilter, setActiveFilter] = useState<JobFilter>("All");
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [deletedJobTitle, setDeletedJobTitle] = useState<string | null>(null);

  const employerJobs = useMemo(
    () => jobs.filter((job) => job.postedBy === user?.email),
    [jobs, user?.email],
  );
  const filteredJobs = employerJobs.filter(
    (job) =>
      activeFilter === "All" || getStatus(job) === activeFilter.toLowerCase(),
  );

  const handleDelete = (job: Job) => {
    setJobToDelete(job);
  };

  const confirmDelete = () => {
    if (!jobToDelete) return;

    deleteJob(jobToDelete.id);
    setDeletedJobTitle(jobToDelete.title);
    setJobToDelete(null);
  };

  return (
    <main>
      {jobToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setJobToDelete(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-job-title"
            aria-describedby="delete-job-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="delete-job-title" className="text-lg font-bold text-slate-900">
                  Delete this job post?
                </h2>
                <p id="delete-job-description" className="mt-2 text-sm leading-6 text-slate-600">
                  “{jobToDelete.title}” will be permanently removed from your job posts.
                  This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                aria-label="Close delete confirmation"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setJobToDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Job
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4" />
                Delete Job
              </button>
            </div>
          </section>
        </div>
      )}

      {deletedJobTitle && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="job-deleted-title"
            className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 id="job-deleted-title" className="mt-4 text-xl font-bold text-slate-900">
              Job deleted
            </h2>
            <p className="mt-2 break-words text-sm leading-6 text-slate-600">
              “{deletedJobTitle}” has been removed from your job posts.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setDeletedJobTitle(null)}
              className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Done
            </button>
          </section>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <BriefcaseBusiness className="h-4 w-4" />
            Employer workspace
          </div>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Manage Jobs
          </h1>
          <p className="mt-2 text-slate-600">
            Track your job posts and their approval status.
          </p>
        </div>
        <div className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <span className="font-bold">{employerJobs.length}</span> job
          {employerJobs.length === 1 ? "" : "s"} posted
        </div>
      </div>

      <div
        className="mt-6 flex flex-wrap gap-2"
        aria-label="Filter jobs by status"
      >
        {filters.map((filter) => {
          const count =
            filter === "All"
              ? employerJobs.length
              : employerJobs.filter(
                  (job) => getStatus(job) === filter.toLowerCase(),
                ).length;

          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                activeFilter === filter
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {filter} <span className="ml-1 opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      {filteredJobs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <BriefcaseBusiness className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            {employerJobs.length === 0
              ? "You have not posted any jobs yet"
              : `No ${activeFilter.toLowerCase()} jobs`}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {employerJobs.length === 0
              ? "Create a job post from the dashboard. It will appear here while awaiting admin review."
              : "Choose another status filter to see your job posts."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredJobs.map((job) => {
            const status = getStatus(job);
            return (
              <article
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-900">
                        {job.title}
                      </h2>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : status === "rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {formatStatus(status)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {job.category} · {job.location} · {job.type}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Posted {job.postedDate ? formatJobDate(job.postedDate) : job.postedAt}
                    </p>
                    {job.deadline && (
                      <p className="mt-1 text-xs text-slate-500">
                        Application deadline: {formatJobDate(job.deadline)}
                      </p>
                    )}
                    {status === "pending" && (
                      <p className="mt-3 text-sm text-amber-700">
                        This job will be visible to applicants after admin
                        approval.
                      </p>
                    )}
                    {status === "rejected" && (
                      <p className="mt-3 text-sm text-red-700">
                        This job is not visible to applicants. Contact an
                        administrator for details.
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {status === "approved" && (
                      <a
                        href="/"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-4 w-4" /> View listings
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(job)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
