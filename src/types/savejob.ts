import type { JobPost } from "./jobPost";

export interface SaveJob {
  id: number;
  user_id: number;
  job_id: number;
  created_at: string;
  job: JobPost | null;
}
