import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import type { Job } from "../../types/job";
import { formatJobDate } from "../../utils/jobDate";
import { approveJobPost, getPendingJobPosts, rejectJobPost } from "../../service/jobPostService";
import { mapJobPost } from "../../utils/jobPostMapper";

function formatSalary(job: Job) {
  const { min, max, currency, period } = job.salary;
  const minimum = min > 0 ? `${currency}${min.toLocaleString()}` : null;
  const maximum = max > 0 ? `${currency}${max.toLocaleString()}` : null;

  if (!minimum && !maximum) return "Not specified";
  if (minimum && maximum) {
    return `${minimum} – ${maximum} / ${period}`;
  }
  return `${minimum ? `From ${minimum}` : `Up to ${maximum}`} / ${period}`;
}

export default function AdminJobReview() {
  const [reviewJobs, setReviewJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPendingJobPosts()
      .then((posts) => { if (active) setReviewJobs(posts.map(mapJobPost)); })
      .catch(() => { if (active) setError("Could not load pending job posts."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const handleApprove = async (jobId: string) => {
    setApprovingId(jobId);
    setError("");
    try {
      await approveJobPost(jobId);
      setReviewJobs((current) => current.map((job) =>
        job.id === jobId ? { ...job, status: "rejected" } : job,
      ));
    } catch {
      setError("Could not approve this job post. Please try again.");
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (jobId: string) => {
    setRejectingId(jobId);
    setError("");
    try {
      await rejectJobPost(jobId);
      setReviewJobs((current) => current.filter((job) => job.id !== jobId));
    } catch {
      setError("Could not reject this job post. Please try again.");
    } finally {
      setRejectingId(null);
    }
  };

  return (
    <main>
      <h1 className="text-3xl font-bold text-slate-900">Review Job Posts</h1>
      <p className="mt-2 text-slate-600">
        Approve employer job posts to make them visible to job seekers.
      </p>

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {isLoading ? (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Loading pending job posts…</p>
      ) : reviewJobs.length === 0 ? (
        <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
          There are no job posts waiting for review.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {reviewJobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Created by {job.company}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Submitted by {job.postedBy ?? "Employer"}
                  </p>
                  <dl className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-medium text-slate-500">Location</dt>
                      <dd className="mt-1 text-slate-900">{job.location}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Salary</dt>
                      <dd className="mt-1 text-slate-900">{formatSalary(job)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Post Date</dt>
                      <dd className="mt-1 text-slate-900">
                        {job.postedDate ? formatJobDate(job.postedDate) : job.postedAt}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Application Deadline</dt>
                      <dd className="mt-1 text-slate-900">
                        {job.deadline ? formatJobDate(job.deadline) : "Not specified"}
                      </dd>
                    </div>
                  </dl>
                  {job.description && (
                    <section className="mt-4">
                      <h3 className="text-sm font-semibold text-slate-900">
                        About the Role
                      </h3>
                      <p className="mt-1 max-w-3xl whitespace-pre-line text-sm text-slate-700">
                        {job.description}
                      </p>
                    </section>
                  )}
                  <div className="mt-4 space-y-4">
                    <section>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Key Responsibilities
                      </h3>
                      {job.responsibilities?.length ? (
                        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
                          {job.responsibilities.map((responsibility, index) => (
                            <li
                              key={`${index}-${responsibility}`}
                            >
                              {responsibility}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-slate-500">
                          No responsibilities specified.
                        </p>
                      )}
                    </section>
                    <section>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Required Qualifications
                      </h3>
                      {job.qualifications?.length || job.requirements?.length ? (
                        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
                          {(job.qualifications ?? job.requirements ?? []).map(
                            (qualification, index) => (
                              <li key={`${index}-${qualification}`}>
                                {qualification}
                              </li>
                            ),
                          )}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-slate-500">
                          No qualifications specified.
                        </p>
                      )}
                    </section>
                    <section>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Required Tech Stack
                      </h3>
                      {(job.techStack ?? job.tags).length > 0 ? (
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {(job.techStack ?? job.tags).map((technology) => (
                            <li
                              key={technology}
                              className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700"
                            >
                              {technology}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-slate-500">
                          No tech stack specified.
                        </p>
                      )}
                    </section>
                    <section>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Contact
                      </h3>
                      <p className="mt-1 text-sm text-slate-700">
                        {job.contact ?? "Not specified"}
                      </p>
                    </section>
                  </div>
                  <span
                    className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      job.status === "rejected"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {job.status === "rejected" ? "Rejected" : "Pending review"}
                  </span>
                </div>
                {job.status !== "rejected" && <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleApprove(job.id)}
                    disabled={approvingId !== null || rejectingId !== null}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" /> {approvingId === job.id ? "Approving…" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReject(job.id)}
                    disabled={approvingId !== null || rejectingId !== null}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                  >
                    <X className="h-4 w-4" /> {rejectingId === job.id ? "Rejecting…" : "Reject"}
                  </button>
                </div>}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
