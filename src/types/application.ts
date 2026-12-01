export interface JobPost {
  id: number;
  job_name: string;
}

export interface Seeker {
  id: number;
  user_id: number;
  fullname: string;
  email: string;
  phone: string | null;
}

export interface Resume {
  id: number;
  fullname: string;
  email: string;
  phone: string | null;
  file_path: string;
}

export interface Application {
  id: number;
  seeker_id: number;
  job_post_id: number;
  resume_id: number;
  cover_letter: string | null;
  file_path: string | null;
  status: string;
  applied_at: string | null;
  job_post: JobPost | null;
  seeker: Seeker | null;
  resume: Resume | null;
}

export type ApplicationResponse = Application[];
