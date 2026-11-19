import { useMemo } from "react";
import { Download, FileText, Inbox, Mail, Phone } from "lucide-react";
import { useAuth } from "../../context/Authcontext";
import { useApplications } from "../../context/ApplicationContext";

function formatAppliedAt(date: string): string {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : parsedDate.toLocaleString();
}

export default function ReviewResume() {
  const { user } = useAuth();
  const { applications, isLoading, error } = useApplications();
  const employerApplications = useMemo(
    () => applications.filter((application) => application.employerEmail === user?.email),
    [applications, user?.email],
  );

  const downloadResume = (applicationId: string, file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name || `resume-${applicationId}`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main>
      <header>
        <p className="text-sm font-semibold text-indigo-600">Employer workspace</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          Review Applications
        </h1>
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
      ) : employerApplications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No applications yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Applications for your job posts will appear here when candidates apply.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {employerApplications.map((application) => (
            <article
              key={application.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-sm font-medium text-indigo-600">
                    Applied for {application.jobTitle}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {application.fullName}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Submitted {formatAppliedAt(application.appliedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadResume(application.id, application.resume)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Download className="h-4 w-4" />
                  Download CV
                </button>
              </div>

              <dl className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-500">Email</dt>
                  <dd className="mt-1 flex items-center gap-2 break-all text-slate-900">
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <a href={`mailto:${application.email}`} className="hover:text-indigo-600">
                      {application.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Phone</dt>
                  <dd className="mt-1 flex items-center gap-2 text-slate-900">
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    {application.phone || "Not provided"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-medium text-slate-500">CV / Resume</dt>
                  <dd className="mt-1 flex items-center gap-2 break-all text-slate-900">
                    <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    {application.resume.name}
                    <span className="text-slate-500">
                      ({(application.resume.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-medium text-slate-500">Cover Letter</dt>
                  <dd className="mt-1 whitespace-pre-line text-slate-700">
                    {application.coverLetter || "No cover letter provided."}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}