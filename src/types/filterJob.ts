export interface FilterState {
  searchQuery: string;
  category: string;
  jobTypes: string[];
  experienceLevels: string[];
  minSalary: number;
}

export interface JobItem {
  id: string;
  title: string;
  company: string;
  logoUrl?: string;
  location: string;
  type: 'Full-Time' | 'Part-Time' | 'Remote' | 'Contract';
  experienceLevel: 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Executive';
  category: string;
  salaryMin: number;
  salaryMax: number;
  postedAt: string;
  tags: string[];
}