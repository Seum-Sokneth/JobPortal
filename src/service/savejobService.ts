import api from "./api";
import type { SaveJob } from "../types/savejob";

interface SaveJobResponse {
  message?: string;
  data: SaveJob;
}

export async function getSavedJobs(): Promise<SaveJob[]> {
  const response = await api.get<SaveJob[] | { data: SaveJob[] }>("/savejob");
  return Array.isArray(response.data) ? response.data : response.data.data;
}

export async function saveJob(jobId: number): Promise<SaveJob> {
  const response = await api.post<SaveJobResponse>("/savejob", { job_id: jobId });
  return response.data.data;
}

export async function removeSavedJob(savedJobId: number): Promise<void> {
  await api.delete(`/savejob/${savedJobId}`);
}
