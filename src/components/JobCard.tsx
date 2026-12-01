import React, { useState } from "react";
import {
  MapPin,
  DollarSign,
  Clock,
  Bookmark,
  Building2,
  ArrowUpRight,
  CalendarDays,
  Mail,
  Phone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Job } from "../types/job";
import ApplyJobModal from "../pages/seeker/ApplyJobModal";
import type { ApplyFormData } from "../pages/seeker/ApplyJobModal";
import { formatJobDate } from "../utils/jobDate";
import { useAuth } from "../context/Authcontext";

interface JobCardProps {
  job: Job;
  onSelect?: (jobId: string) => void;
  onToggleSave?: (jobId: string) => void;
  onApply?: (jobId: string, data: ApplyFormData) => Promise<void> | void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onSelect,
  onToggleSave,
  onApply,
}) => {
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const openJobDetails = () => {
    onSelect?.(job.id);
    navigate(`/jobs/${job.id}`, { state: { job } });
  };

  const formatSalary = (
    min: number,
    max: number,
    currency: string,
    period: string,
  ) => {
    const formatAmount = (amount: number) =>
      new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
        amount,
      );
    const formattedMin = min > 0 ? `${currency}${formatAmount(min)}` : null;
    const formattedMax = max > 0 ? `${currency}${formatAmount(max)}` : null;

    if (formattedMin && formattedMax)
      return `${formattedMin} - ${formattedMax} / ${period}`;
    if (formattedMin) return `From ${formattedMin} / ${period}`;
    if (formattedMax) return `Up to ${formattedMax} / ${period}`;
    return "Salary not specified";
  };
  const contact = job.contact?.trim();
  const isEmail = Boolean(contact?.includes("@"));
  const isPhone = Boolean(contact && /^[+\d\s().-]+$/.test(contact));
  const contactHref = isEmail
    ? `mailto:${contact}`
    : isPhone
      ? `tel:${contact?.replace(/[^+\d]/g, "")}`
      : undefined;

  return (
    <div
      className={`group relative bg-white rounded-2xl p-6 border transition-all duration-300 hover:shadow-xl ${
        job.isFeatured
          ? "border-indigo-300 bg-gradient-to-r from-indigo-50/30 to-white"
          : "border-slate-200/80 hover:border-indigo-200"
      }`}
    >
      {job.isFeatured && (
        <span className="absolute top-4 right-4 bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
          Featured
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        {/* Company Logo & Info */}
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-700 font-bold text-lg overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform">
            {job.logoUrl ? (
              <img
                src={job.logoUrl}
                alt={job.company}
                className="h-full w-full object-cover"
              />
            ) : (
              <Building2 className="h-6 w-6 text-slate-500" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold">
              <button
                type="button"
                onClick={openJobDetails}
                className="text-slate-900 group-hover:text-indigo-600 cursor-pointer transition-colors flex items-center gap-1 text-left"
              >
                {job.title}
                <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </h3>
            <p className="text-sm font-medium text-slate-500">{job.company}</p>
          </div>
        </div>

        {/* Bookmark Button */}
        {user?.role === "jobseeker" && onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(job.id)}
            className={`p-2 rounded-xl border transition-colors ${
              job.isSaved
                ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                : "border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            }`}
            aria-label={job.isSaved ? "Remove saved job" : "Save job"}
            aria-pressed={job.isSaved}
          >
            <Bookmark
              className={`h-5 w-5 ${job.isSaved ? "fill-current" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Meta Specs */}
      <div className="mt-4 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs sm:text-sm text-slate-600">
        <div className="flex items-center space-x-1">
          <MapPin className="h-4 w-4 text-slate-400" />
          <span>{job.location}</span>
        </div>
        <div className="flex items-center space-x-1">
          <DollarSign className="h-4 w-4 text-slate-400" />
          <span className="font-semibold text-slate-900">
            {formatSalary(
              job.salary.min,
              job.salary.max,
              job.salary.currency,
              job.salary.period,
            )}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <Clock className="h-4 w-4 text-slate-400" />
          <span>
            {job.postedDate
              ? `Posted ${formatJobDate(job.postedDate)}`
              : job.postedAt}
          </span>
        </div>
        {job.deadline && (
          <div className="flex items-center space-x-1">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <span>Deadline {formatJobDate(job.deadline)}</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-slate-600 sm:text-sm">
        {isEmail ? (
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        )}
        <span className="font-medium text-slate-500">Contact:</span>
        {contactHref ? (
          <a
            href={contactHref}
            className="break-all text-indigo-600 hover:underline"
          >
            {contact || "Not provided"}
          </a>
        ) : (
          <span className="break-all">{contact || "Not provided"}</span>
        )}
      </div>

      {/* Tags & Action */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">
            {job.type}
          </span>
          {job.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex w-full sm:w-auto gap-2">
          <button
            type="button"
            onClick={openJobDetails}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-semibold transition-colors"
          >
            View Details
          </button>
          {/* <button
            type="button"
            onClick={() => setIsApplyModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            Apply Now
          </button> */}
        </div>
      </div>
      <ApplyJobModal
        isOpen={isApplyModalOpen}
        jobTitle={job.title}
        companyName={job.company}
        onClose={() => setIsApplyModalOpen(false)}
        onSubmit={(data) => {
          if (!onApply) {
            throw new Error(
              "Application submission is not configured. Please try again later.",
            );
          }
          return onApply(job.id, data);
        }}
      />
    </div>
  );
};
