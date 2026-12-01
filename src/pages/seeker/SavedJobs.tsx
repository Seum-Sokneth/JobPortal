import { Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { JobCard } from "../../components/JobCard";
import { useJobs } from "../../context/JobContext";

export default function SavedJobs() {
  const { savedJobs, isSavedJobsLoading, toggleSaved } = useJobs();

  return (
    <main className="min-h-screen bg-slate-50/50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Bookmark className="h-7 w-7 text-indigo-600" />
          <h1 className="text-3xl font-extrabold text-slate-900">Saved Jobs</h1>
        </div>

        {isSavedJobsLoading ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
            Loading saved jobs...
          </p>
        ) : savedJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} onToggleSave={toggleSaved} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-900">
              No saved jobs yet
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Save jobs you’re interested in and they’ll appear here.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse jobs
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
