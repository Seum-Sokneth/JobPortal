import React, { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  DollarSign,
  Clock,
  CalendarDays,
  Users,
  Globe,
  Bookmark,
  ArrowLeft,
  CheckCircle2,
  Send,
  Mail,
  Phone,
} from "lucide-react";
import type { Job } from "../types/job";
import { ApplyJobModal } from "./seeker/ApplyJobModal";
import type { ApplyFormData } from "./seeker/ApplyJobModal";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/Authcontext";
import { formatJobDate } from "../utils/jobDate";
import { useJobs } from "../context/JobContext";
import { getJobPost } from "../service/jobPostService";
import { submitJobApplication } from "../service/applicationService";
import { mapJobPost } from "../utils/jobPostMapper";

interface JobDetailViewProps {
  job?: Job;
  onBack?: () => void;
}

export const JobDetailView: React.FC<JobDetailViewProps> = ({
  job: initialJob,
  onBack,
}) => {
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);
  const [fetchedJob, setFetchedJob] = useState<Job>();
  const [isLoading, setIsLoading] = useState(!initialJob);
  const [loadError, setLoadError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { jobId } = useParams<{ jobId: string }>();
  const { isAuthenticated, user } = useAuth();
  const { jobs, toggleSaved } = useJobs();
  const job = initialJob ?? fetchedJob;
  const isSaved =
    jobs.find((listedJob) => listedJob.id === job?.id)?.isSaved ?? false;

  useEffect(() => {
    if (initialJob || !jobId) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setFetchedJob(undefined);
    setLoadError("");
    getJobPost(jobId)
      .then((post) => {
        if (active) setFetchedJob(mapJobPost(post));
      })
      .catch(() => {
        if (active) setLoadError("Could not load this job post.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialJob, jobId]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 text-slate-600">
        Loading job details…
      </main>
    );
  }
  if (!job) {
    return (
      <main
        role="alert"
        className="mx-auto max-w-7xl px-4 py-12 text-slate-600"
      >
        {loadError || "Job post not found."}
      </main>
    );
  }

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    setIsApplyModalOpen(true);
  };

  const handleApplySubmit = async (data: ApplyFormData) => {
    if (!user || user.role !== "jobseeker") {
      throw new Error("Please sign in as a job seeker to apply.");
    }
    if (!data.resume) {
      throw new Error("Please upload your resume before applying.");
    }

    await submitJobApplication(user.id, job.id, data);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Navigation / Back Button */}
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Job Listings</span>
          </button>
        )}

        {/* Main Header Banner */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center space-x-5">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold text-2xl flex-shrink-0">
              {job.logoUrl ? (
                <img
                  src={job.logoUrl}
                  alt={job.company}
                  className="h-full w-full object-cover rounded-2xl"
                />
              ) : (
                <Building2 className="h-10 w-10 text-indigo-600" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                  {job.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  {job.type}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {job.title}
              </h1>
              <p className="text-sm font-medium text-slate-500">
                {job.company}
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center space-x-3 self-start md:self-auto">
            {user?.role === "jobseeker" && (
              <button
                onClick={() => toggleSaved(job.id)}
                className={`p-3 rounded-xl border transition-colors ${
                  isSaved
                    ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                    : "border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
                aria-label={isSaved ? "Remove saved job" : "Save job"}
                aria-pressed={isSaved}
              >
                <Bookmark
                  className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`}
                />
              </button>
            )}
            <button
              onClick={handleApplyClick}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors shadow-md flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>Apply Now</span>
            </button>
          </div>
        </div>

        {/* 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Full Description & Requirements */}
          <div className="lg:col-span-8 space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            {/* Overview Meta Tags */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Location</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {job.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">
                    Offered Salary
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {job.salary.min || job.salary.max
                      ? `${job.salary.currency}${job.salary.min.toLocaleString()} - ${job.salary.currency}${job.salary.max.toLocaleString()} / ${job.salary.period}`
                      : "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">
                    Date Posted
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {job.postedDate
                      ? formatJobDate(job.postedDate)
                      : job.postedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">
                    Application Deadline
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {job.deadline
                      ? formatJobDate(job.deadline)
                      : "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {/* Role Overview */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900">
                About the Role
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description || "No role description provided."}
              </p>
            </div>

            {/* Responsibilities List */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                Key Responsibilities
              </h3>
              {job.responsibilities?.length ? (
                <ul className="space-y-2 text-sm text-slate-600">
                  {job.responsibilities.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="flex items-start space-x-2"
                    >
                      <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  No responsibilities provided.
                </p>
              )}
            </div>

            {/* Qualifications */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                Required Qualifications
              </h3>
              {job.qualifications?.length ? (
                <ul className="space-y-2 text-sm text-slate-600">
                  {job.qualifications.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="flex items-start space-x-2"
                    >
                      <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  No qualifications provided.
                </p>
              )}
            </div>

            {/* Tech Stack Tags */}
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Required Tech Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {job.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {job.benefits && job.benefits.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Benefits
                </h4>
                <div className="flex flex-wrap gap-2">
                  {job.benefits.map((benefit) => (
                    <span
                      key={benefit}
                      className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Company & Sidebar Info */}
          <div className="lg:col-span-4 space-y-6">
            {/* Company Summary Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
                About Company
              </h3>

              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 overflow-hidden rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                  {job.logoUrl ? (
                    <img
                      src={job.logoUrl}
                      alt={`${job.company} logo`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    job.company.charAt(0)
                  )}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    {job.company}
                  </h4>
                  <p className="text-xs text-slate-500">{job.category}</p>
                </div>
              </div>

              <div className="space-y-3 pt-2 text-xs sm:text-sm text-slate-600">
                {job.companySize && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2 text-slate-500">
                      <Users className="h-4 w-4" />
                      <span>Company Size</span>
                    </span>
                    <span className="font-semibold text-slate-800">
                      {job.companySize.toLocaleString()} employees
                    </span>
                  </div>
                )}
                {job.companyWebsite && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center space-x-2 text-slate-500">
                      <Globe className="h-4 w-4" />
                      <span>Website</span>
                    </span>
                    <a
                      href={
                        job.companyWebsite.startsWith("http")
                          ? job.companyWebsite
                          : `https://${job.companyWebsite}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-right font-semibold text-indigo-600 hover:underline"
                    >
                      {job.companyWebsite}
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center space-x-2 text-slate-500">
                    {job.contact?.includes("@") ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <Phone className="h-4 w-4" />
                    )}
                    <span>Contact</span>
                  </span>
                  {job.contact ? (
                    job.contact.includes("@") ? (
                      <a
                        href={`mailto:${job.contact}`}
                        className="break-all text-right font-semibold text-indigo-600 hover:underline"
                      >
                        {job.contact}
                      </a>
                    ) : (
                      <span className="break-all text-right font-semibold text-slate-800">
                        {job.contact}
                      </span>
                    )
                  ) : (
                    <span className="text-slate-400">Not provided</span>
                  )}
                </div>
              </div>

              {job.companyId && (
                <button
                  type="button"
                  onClick={() => navigate(`/companies/${job.companyId}`)}
                  className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-colors"
                >
                  View Company Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Apply Modal */}
      <ApplyJobModal
        isOpen={isApplyModalOpen}
        jobTitle={job.title}
        companyName={job.company}
        initialName={user?.name}
        initialEmail={user?.email}
        onClose={() => setIsApplyModalOpen(false)}
        onSubmit={handleApplySubmit}
      />
    </div>
  );
};

export default JobDetailView;
