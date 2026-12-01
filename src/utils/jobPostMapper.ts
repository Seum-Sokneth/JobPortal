import type { Job } from "../types/job";
import type { JobPost } from "../types/jobPost";

export function mapJobPost(post: JobPost): Job {
  const employmentType = post.employment_type?.toLowerCase() ?? "";
  const type: Job["type"] = employmentType.includes("part")
    ? "Part-Time"
    : employmentType.includes("contract")
      ? "Contract"
      : employmentType.includes("intern")
        ? "Internship"
        : employmentType.includes("remote")
          ? "Remote"
          : "Full-Time";
  const tags = Array.isArray(post.tech_stack)
    ? post.tech_stack
    : typeof post.tech_stack === "string"
      ? post.tech_stack.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [];
  const splitLines = (value: string | null) =>
    value?.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) ?? [];
  const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
  };
  const currencyCode = post.currency?.toUpperCase() ?? "USD";
  const currency = currencySymbols[currencyCode] ?? currencyCode;

  return {
    id: String(post.id),
    title: post.job_name,
    company: post.company?.name ?? "Company",
    logoUrl: post.company?.logo_url || post.company?.logo_company || undefined,
    location: post.company?.location ?? "Location not provided",
    contact: post.company?.contact ?? undefined,
    companyId: post.company_id,
    departmentId: post.department_id,
    companyWebsite: post.company?.website ?? undefined,
    companySize: Number(post.company?.total_employee) || undefined,
    experienceLevel: post.experience_level ?? undefined,
    type,
    category: post.department?.name ?? "Other",
    salary: {
      min: Number(post.minimum_salary) || 0,
      max: Number(post.maximum_salary) || 0,
      currency,
      period: "year",
    },
    postedAt: post.post_date ?? "Recently posted",
    postedDate: post.post_date ?? undefined,
    deadline: post.deadline ?? undefined,
    tags,
    status: post.status === "published"
      ? "approved"
      : post.status === "rejected"
        ? "rejected"
        : "pending",
    description: post.about_role ?? undefined,
    responsibilities: splitLines(post.responsibilities),
    qualifications: splitLines(post.required_qualifications),
    requirements: splitLines(post.required_qualifications),
    techStack: tags,
    benefits: Array.isArray(post.benefits)
      ? post.benefits
      : typeof post.benefits === "string"
        ? post.benefits.split(",").map((benefit) => benefit.trim()).filter(Boolean)
        : [],
  };
}
