import api from "./api";
import type { Department, JobPost } from "../types/jobPost";

interface JobPostDetailResponse {
  message?: string;
  data: JobPost;
}

interface JobPostsResponse {
  message: string;
  data: JobPost[];
}

export interface CreateJobPostData {
  company_id: number;
  department_id: number;
  job_name: string;
  post_date: string;
  deadline: string;
  employment_type: string;
  experience_level: string;
  minimum_salary: number | null;
  maximum_salary: number | null;
  about_role: string;
  responsibilities: string;
  required_qualifications: string;
  tech_stack: string;
  currency: string;
  benefits: string;
}

/** Fetch published job posts from the public Laravel API endpoint. */
export async function getJobPosts(): Promise<JobPost[]> {
  const response = await api.get<JobPost[] | { data: JobPost[] }>("/job-posts");
  return Array.isArray(response.data) ? response.data : response.data.data;
}

/** Fetch every job post owned by the signed-in employer, including rejected posts. */
export async function getEmployerJobPosts(): Promise<JobPost[]> {
  const response = await api.get<JobPost[]>("/employer/job-posts");
  return response.data;
}

export async function getJobPost(id: number | string): Promise<JobPost> {
  const response = await api.get<JobPostDetailResponse>(`/job-posts/${id}`);
  return response.data.data;
}

export async function getPendingJobPosts(): Promise<JobPost[]> {
  const response = await api.get<JobPostsResponse>("/admin/job-posts/pending");
  return response.data.data;
}

export async function approveJobPost(id: number | string): Promise<JobPost> {
  const response = await api.patch<JobPostDetailResponse>(`/admin/job-posts/${id}/approve`);
  return response.data.data;
}

export async function rejectJobPost(id: number | string): Promise<JobPost> {
  const response = await api.patch<JobPostDetailResponse>(`/admin/job-posts/${id}/reject`);
  return response.data.data;
}

export async function createJobPost(values: CreateJobPostData): Promise<JobPost> {
  const response = await api.post<JobPostDetailResponse>("/job-posts", values);
  return response.data.data;
}

export async function updateJobPost(id: number | string, values: CreateJobPostData): Promise<JobPost> {
  const response = await api.put<JobPostDetailResponse>(`/job-posts/${id}`, values);
  return response.data.data;
}

export async function getJobDepartments(): Promise<Department[]> {
  const response = await api.get<Department[] | { data: Department[] }>("/job-departements");
  return Array.isArray(response.data) ? response.data : response.data.data;
}
