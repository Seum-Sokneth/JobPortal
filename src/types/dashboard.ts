export type DashboardRole = "admin" | "employer" | "seeker";

export interface DashboardUser {
  id: number;
  name: string;
  email: string;
  role: DashboardRole;
  created_at: string;
  deleted_at?: string | null;
  is_deleted?: boolean;
  seeker_profile?: {
    id: number;
    fullname: string;
    email: string;
    phone: string | null;
    profile_image_url: string | null;
  } | null;
}

export interface PaginatedDashboardUsers {
  data: DashboardUser[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface DashboardResponse {
  status: "success";
  data: {
    totals: {
      users: number;
      companies: number;
      job_posts: number;
    };
    users: PaginatedDashboardUsers;
  };
}

export interface DashboardParams {
  role?: DashboardRole;
  per_page?: number;
  page?: number;
}
