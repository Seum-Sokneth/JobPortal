import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  Trash2,
  X,
  Pencil,
} from "lucide-react";
import { useAuth } from "../../context/Authcontext";
import { useJobs } from "../../context/JobContext";
import type { Job } from "../../types/job";
import { formatJobDate } from "../../utils/jobDate";
import CreateJobForm, { type JobFormData } from "./CreateJobForm";
import { getEmployerJobPosts, updateJobPost } from "../../service/jobPostService";
import { mapJobPost } from "../../utils/jobPostMapper";

type JobFilter = "All" | "Pending" | "Approved" | "Rejected";

const filters: JobFilter[] = ["All", "Pending", "Approved", "Rejected"];

function getStatus(job: Job): NonNullable<Job["status"]> {
  return job.status ?? "pending";
}

function formatStatus(status: NonNullable<Job["status"]>): string {
  return status === "approved"
    ? "Approved"
    : status === "pending"
      ? "Pending review"
      : "Rejected";
}

function toEditFormData(job: Job): JobFormData {
  const type: JobFormData["employmentType"] = job.type === "Full-Time"
    ? "Full-time"
    : job.type === "Part-Time"
      ? "Part-time"
      : job.type;
  const experience = (job.experienceLevel ?? "mid-level").toLowerCase();
  const experienceLevel: JobFormData["experienceLevel"] = experience.includes("entry")
    ? "Entry Level"
    : experience.includes("senior")
      ? "Senior Level"
      : experience.includes("executive") || experience.includes("lead")
        ? "Lead / Executive"
        : "Mid Level";
  const dateForInput = (value?: string) => value?.split("T")[0] ?? "";

  return {
    title: job.title,
    department: job.departmentId ? String(job.departmentId) : "",
    location: job.location,
    postedDate: dateForInput(job.postedDate),
    deadline: dateForInput(job.deadline),
    employmentType: type,
    experienceLevel,
    salaryMin: job.salary.min ? String(job.salary.min) : "",
    salaryMax: job.salary.max ? String(job.salary.max) : "",
    currency: job.salary.currency === "$" ? "USD" : job.salary.currency,
    description: job.description ?? "",
    responsibilities: (job.responsibilities ?? []).join("\n"),
    qualifications: (job.qualifications ?? job.requirements ?? []).join("\n"),
    requiredTechStack: job.techStack ?? job.tags,
    contact: job.contact ?? "",
    benefits: job.benefits ?? [],
  };
}

export default function ManageJob() {
  const { user } = useAuth();
  const { jobs, deleteJob, updateJob } = useJobs();
  const [activeFilter, setActiveFilter] = useState<JobFilter>("All");
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [jobToEdit, setJobToEdit] = useState<Job | null>(null);
  const [deletedJobTitle, setDeletedJobTitle] = useState<string | null>(null);
  const [apiEmployerJobs, setApiEmployerJobs] = useState<Job[]>([]);

  useEffect(() => {
    let active = true;
    getEmployerJobPosts()
      .then((posts) => {
        if (!active) return;
        setApiEmployerJobs(posts.map((post) => ({ ...mapJobPost(post), postedBy: user?.email })));
      })
      .catch(() => { /* Keep the saved local statuses if the public API is unavailable. */ });
    return () => { active = false; };
  }, [user?.id, user?.email]);

  const employerJobs = useMemo(
    () => {
      const combined = new Map(jobs
        .filter((job) => job.postedBy === user?.email)
        .map((job) => [job.id, job]));
      apiEmployerJobs.forEach((job) => combined.set(job.id, job));
      return [...combined.values()];
    },
    [apiEmployerJobs, jobs, user?.email],
  );
  const filteredJobs = employerJobs.filter(
    (job) => activeFilter === "All" || getStatus(job) === activeFilter.toLowerCase(),
  );

  const statusForJob = (job: Job) => getStatus(job);

  const handleEdit = async (data: JobFormData) => {
    if (!jobToEdit?.companyId) throw new Error("This job is missing its company ID. Repost it to enable editing.");
    const updatedPost = await updateJobPost(jobToEdit.id, {
      company_id: jobToEdit.companyId,
      department_id: Number(data.department),
      job_name: data.title.trim(),
      post_date: data.postedDate,
      deadline: data.deadline,
      employment_type: data.employmentType,
      experience_level: data.experienceLevel === "Entry Level" ? "entry-level" : data.experienceLevel === "Mid Level" ? "mid-level" : data.experienceLevel === "Senior Level" ? "senior-level" : "executive",
      minimum_salary: data.salaryMin ? Number(data.salaryMin) : null,
      maximum_salary: data.salaryMax ? Number(data.salaryMax) : null,
      about_role: data.description.trim(),
      responsibilities: data.responsibilities.trim(),
      required_qualifications: data.qualifications.trim(),
      tech_stack: data.requiredTechStack.join(", "),
      currency: data.currency,
      benefits: data.benefits.join(", "),
    });
    const updatedJob = mapJobPost(updatedPost);
    updateJob({
      ...jobToEdit,
      ...updatedJob,
      location: jobToEdit.location,
      contact: jobToEdit.contact,
      postedBy: jobToEdit.postedBy,
      isSaved: jobToEdit.isSaved,
    });
    setJobToEdit(null);
  };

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
      {jobToEdit && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 max-w-4xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <CreateJobForm
              initialData={toEditFormData(jobToEdit)}
              submitLabel="Save Changes"
              onCancel={() => setJobToEdit(null)}
              onSubmitSuccess={handleEdit}
              readOnlyCompanyFields
            />
          </div>
        </div>
      )}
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
                  (job) => statusForJob(job) === filter.toLowerCase(),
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
            const status = statusForJob(job);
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
                    <button
                      type="button"
                      onClick={() => setJobToEdit(job)}
                      className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      <Pencil className="h-4 w-4" /> Edit
                    </button>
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
