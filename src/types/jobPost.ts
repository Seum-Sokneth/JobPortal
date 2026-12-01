export interface Company {
  id: number;
  employer_id?: number;
  name: string;
  logo_company: string | null;
  logo_url?: string | null;
  title: string | null;
  total_employee?: number | string | null;
  location: string | null;
  contact?: string | null;
  website: string | null;
}

export interface Department {
  id: number;
  name: string;
}

export interface JobPost {
  id: number;
  company_id: number;
  department_id: number;

  job_name: string;
  post_date: string | null;
  deadline: string | null;

  employment_type: string;
  experience_level: string;

  minimum_salary: string | number | null;
  maximum_salary: string | number | null;

  about_role: string | null;
  responsibilities: string | null;
  required_qualifications: string | null;

  tech_stack: string[] | string | null;
  currency: string | null;
  benefits: string[] | string | null;

  status: string;
  published_at: string | null;

  company: Company | null;
  department: Department | null;

  created_at: string;
  updated_at: string;
}

export interface JobPostResponse {
  success?: boolean;
  message: string;
  data: JobPost[];
}
