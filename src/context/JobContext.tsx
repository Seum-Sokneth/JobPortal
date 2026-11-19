import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Job } from '../types/job';
import { useAuth } from './Authcontext';

const JOBS_STORAGE_KEY = 'jobPortalJobs';
const SAVED_JOBS_STORAGE_KEY = 'jobPortalSavedJobs';

const DEFAULT_JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Senior React Developer',
    company: 'TechCorp Global',
    location: 'Remote / Phnom Penh',
    type: 'Full-Time',
    category: 'Software Engineering',
    salary: { min: 60000, max: 90000, currency: '$', period: 'year' },
    postedAt: '2 hours ago',
    tags: ['React', 'TypeScript', 'Tailwind CSS'],
    isFeatured: true,
    isSaved: false,
    status: 'approved',
  },
  {
    id: 'job-2',
    title: 'Java Spring Boot Engineer',
    company: 'Fintech Solutions',
    location: 'Phnom Penh, Cambodia',
    type: 'Full-Time',
    category: 'Software Engineering',
    salary: { min: 45000, max: 70000, currency: '$', period: 'year' },
    postedAt: '1 day ago',
    tags: ['Java', 'Spring Boot', 'PostgreSQL'],
    isFeatured: false,
    isSaved: false,
    status: 'approved',
  },
  {
    id: 'job-3',
    title: 'UI/UX Product Designer',
    company: 'Creative Studio',
    location: 'Remote',
    type: 'Contract',
    category: 'Design',
    salary: { min: 40, max: 65, currency: '$', period: 'hour' },
    postedAt: '3 days ago',
    tags: ['Figma', 'User Research', 'Prototyping'],
    isFeatured: false,
    isSaved: false,
    status: 'approved',
  },
];

interface JobContextValue {
  jobs: Job[];
  addJob: (job: Job) => void;
  deleteJob: (jobId: string) => void;
  setJobStatus: (jobId: string, status: 'approved' | 'rejected') => void;
  toggleSaved: (jobId: string) => void;
}

const JobContext = createContext<JobContextValue | undefined>(undefined);

function readStoredJobs(): Job[] {
  const storedJobs = window.localStorage.getItem(JOBS_STORAGE_KEY);
  if (!storedJobs) return DEFAULT_JOBS;

  try {
    const parsedJobs: unknown = JSON.parse(storedJobs);
    if (
      Array.isArray(parsedJobs)
      && parsedJobs.every((job) =>
        typeof job === 'object'
        && job !== null
        && 'id' in job
        && typeof job.id === 'string'
        && 'title' in job
        && typeof job.title === 'string'
        && 'status' in job
        && (job.status === 'pending' || job.status === 'approved' || job.status === 'rejected'),
      )
    ) {
      return parsedJobs as Job[];
    }
  } catch (error) {
    console.error('Could not read saved job listings.', error);
  }

  window.localStorage.removeItem(JOBS_STORAGE_KEY);
  return DEFAULT_JOBS;
}

function readSavedJobsByUser(): Record<string, string[]> {
  const storedSavedJobs = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
  if (!storedSavedJobs) return {};

  try {
    const parsedSavedJobs: unknown = JSON.parse(storedSavedJobs);
    if (
      typeof parsedSavedJobs === 'object'
      && parsedSavedJobs !== null
      && !Array.isArray(parsedSavedJobs)
      && Object.values(parsedSavedJobs).every(
        (jobIds) => Array.isArray(jobIds) && jobIds.every((jobId) => typeof jobId === 'string'),
      )
    ) {
      return parsedSavedJobs as Record<string, string[]>;
    }
  } catch (error) {
    console.error('Could not read saved jobs.', error);
  }

  window.localStorage.removeItem(SAVED_JOBS_STORAGE_KEY);
  return {};
}

export function JobProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>(readStoredJobs);
  const [savedJobsByUser, setSavedJobsByUser] = useState<Record<string, string[]>>(readSavedJobsByUser);
  const savedJobIds = useMemo(
    () => user?.role === 'jobseeker' ? savedJobsByUser[user.id] ?? [] : [],
    [user, savedJobsByUser],
  );

  const updateJobs = useCallback((update: (currentJobs: Job[]) => Job[]) => {
    setJobs((currentJobs) => {
      const nextJobs = update(currentJobs);
      window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(nextJobs));
      return nextJobs;
    });
  }, []);

  const addJob = useCallback((job: Job) => {
    updateJobs((currentJobs) => [job, ...currentJobs]);
  }, [updateJobs]);

  const deleteJob = useCallback((jobId: string) => {
    updateJobs((currentJobs) => currentJobs.filter((job) => job.id !== jobId));
  }, [updateJobs]);

  const setJobStatus = useCallback((jobId: string, status: 'approved' | 'rejected') => {
    updateJobs((currentJobs) =>
      currentJobs.map((job) => job.id === jobId ? { ...job, status } : job),
    );
  }, [updateJobs]);

  const toggleSaved = useCallback((jobId: string) => {
    if (!user || user.role !== 'jobseeker') {
      throw new Error('Only job seekers can save jobs.');
    }

    setSavedJobsByUser((currentSavedJobs) => {
      const currentJobIds = currentSavedJobs[user.id] ?? [];
      const nextJobIds = currentJobIds.includes(jobId)
        ? currentJobIds.filter((currentJobId) => currentJobId !== jobId)
        : [...currentJobIds, jobId];
      const nextSavedJobs = { ...currentSavedJobs, [user.id]: nextJobIds };
      window.localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(nextSavedJobs));
      return nextSavedJobs;
    });
  }, [user]);

  const value = useMemo(() => ({
    jobs: jobs.map((job) => ({ ...job, isSaved: savedJobIds.includes(job.id) })),
    addJob,
    deleteJob,
    setJobStatus,
    toggleSaved,
  }), [jobs, savedJobIds, addJob, deleteJob, setJobStatus, toggleSaved]);

  return <JobContext.Provider value={value}>{children}</JobContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useJobs(): JobContextValue {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider.');
  }
  return context;
}
