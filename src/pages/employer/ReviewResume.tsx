import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Inbox, Mail, Phone, Trash2 } from "lucide-react";
import { formatCambodiaDateTime } from "../../utils/jobDate";
import {
  downloadApplicationResume,
  deleteApplication as deleteApplicationRequest,
  getApplications,
  type JobApplication,
} from "../../service/applicationService";

export default function ReviewResume() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getApplications()
      .then((results) => {
        if (active) setApplications(results);
      })
      .catch(() => {
        if (active) setError("Applications could not be loaded. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = useCallback(async (application: JobApplication) => {
    if (!window.confirm("Delete this application? This cannot be undone.")) return;

    setDeletingId(application.id);
    setError(null);
    try {
      await deleteApplicationRequest(application.id);
      setApplications((current) => current.filter((item) => item.id !== application.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "The application could not be deleted.");
    } finally {
      setDeletingId(null);
    }
  }, []);

  const handleDownload = useCallback(async (application: JobApplication) => {
    setDownloadingId(application.id);
    setError(null);
    try {
      const file = await downloadApplicationResume(application.id);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      const filePath = application.file_path || application.resume?.file_path;
      link.download = filePath?.split(/[\\/]/).pop() || `resume-${application.id}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "The resume could not be downloaded.");
    } finally {
      setDownloadingId(null);
    }
  }, []);

  return (
    <main>
      <header>
        <p className="text-sm font-semibold text-indigo-600">Employer workspace</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Review Applications</h1>
        <p className="mt-2 text-slate-600">
          Review applicant details and download submitted CVs for your job posts.
        </p>
      </header>

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
          Loading applications...
        </p>
      ) : applications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">No applications yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Applications for your job posts will appear here when candidates apply.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((application) => {
            const resume = application.resume;
            const seeker = application.seeker;
            const appliedAt = application.applied_at;
            return (
              <article
                key={application.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-sm font-medium text-indigo-600">
                      Applied for {application.job_post?.job_name ?? "Job post"}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                      {resume?.fullname ?? seeker?.fullname ?? "Applicant"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {appliedAt ? `Submitted ${formatCambodiaDateTime(appliedAt)}` : "Application date unavailable"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!(resume?.file_path || application.file_path) || downloadingId === application.id}
                      onClick={() => void handleDownload(application)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Download className="h-4 w-4" />
                      {downloadingId === application.id ? "Downloading..." : "Download CV"}
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === application.id}
                      onClick={() => void handleDelete(application)}
                      aria-label={`Delete application from ${resume?.fullname ?? seeker?.fullname ?? "applicant"}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      {deletingId === application.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>

                <dl className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-slate-500">Email</dt>
                    <dd className="mt-1 flex items-center gap-2 break-all text-slate-900">
                      <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                      <a href={`mailto:${resume?.email ?? seeker?.email ?? ""}`} className="hover:text-indigo-600">
                        {resume?.email ?? seeker?.email ?? "Not provided"}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Phone</dt>
                    <dd className="mt-1 flex items-center gap-2 text-slate-900">
                      <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                      {resume?.phone || seeker?.phone || "Not provided"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-medium text-slate-500">CV / Resume</dt>
                    <dd className="mt-1 flex items-center gap-2 break-all text-slate-900">
                      <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                      {(application.file_path || resume?.file_path)?.split(/[\\/]/).pop() ?? "Resume unavailable"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-medium text-slate-500">Cover Letter</dt>
                    <dd className="mt-1 whitespace-pre-line text-slate-700">
                      {application.cover_letter || "No cover letter provided."}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
