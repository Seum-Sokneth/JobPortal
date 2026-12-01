export interface Job {
  id: string;
  title: string;
  company: string;
  logoUrl?: string;
  location: string;
  type: 'Full-Time' | 'Part-Time' | 'Remote' | 'Contract' | 'Internship';
  category: string;
  salary: {
    min: number;
    max: number;
    currency: string;
    period: 'year' | 'month' | 'hour';
  };
  postedAt: string;
  postedDate?: string;
  deadline?: string;
  tags: string[];
  isFeatured?: boolean;
  isSaved?: boolean;
  status?: 'pending' | 'approved' | 'rejected';
  postedBy?: string;
  description?: string;
  requirements?: string[];
  responsibilities?: string[];
  qualifications?: string[];
  techStack?: string[];
  contact?: string;
  companyId?: number;
  departmentId?: number;
  companyWebsite?: string;
  companySize?: number;
  experienceLevel?: string;
  benefits?: string[];
}
