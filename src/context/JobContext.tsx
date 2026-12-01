import {
  createContext,
  useCallback,
  useEffect,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Job } from '../types/job';
import { useAuth } from './Authcontext';
import { getSavedJobs, removeSavedJob, saveJob } from '../service/savejobService';
import type { SaveJob } from '../types/savejob';
import { mapJobPost } from '../utils/jobPostMapper';

const JOBS_STORAGE_KEY = 'jobPortalJobs';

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
  updateJob: (job: Job) => void;
  deleteJob: (jobId: string) => void;
  setJobStatus: (jobId: string, status: 'approved' | 'rejected') => void;
  savedJobs: Job[];
  isSavedJobsLoading: boolean;
  toggleSaved: (jobId: string) => Promise<void>;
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

export function JobProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>(readStoredJobs);
  const [savedJobRecords, setSavedJobRecords] = useState<SaveJob[]>([]);
  const [isSavedJobsLoading, setIsSavedJobsLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'jobseeker') {
      setSavedJobRecords([]);
      setIsSavedJobsLoading(false);
      return;
    }

    let active = true;
    setIsSavedJobsLoading(true);
    getSavedJobs()
      .then((records) => { if (active) setSavedJobRecords(records); })
      .catch((error: unknown) => {
        console.error('Could not load saved jobs from the server.', error);
        if (active) setSavedJobRecords([]);
      })
      .finally(() => { if (active) setIsSavedJobsLoading(false); });

    return () => { active = false; };
  }, [user?.id, user?.role]);

  const savedJobIds = useMemo(
    () => new Set(savedJobRecords.map((record) => String(record.job_id))),
    [savedJobRecords],
  );
  const savedJobListings = useMemo(
    () => savedJobRecords.flatMap((record) => record.job
      ? [{ ...mapJobPost(record.job), isSaved: true }]
      : []),
    [savedJobRecords],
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

  const updateJob = useCallback((updatedJob: Job) => {
    updateJobs((currentJobs) => currentJobs.some((job) => job.id === updatedJob.id)
      ? currentJobs.map((job) => job.id === updatedJob.id ? updatedJob : job)
      : [updatedJob, ...currentJobs]);
  }, [updateJobs]);

  const deleteJob = useCallback((jobId: string) => {
    updateJobs((currentJobs) => currentJobs.filter((job) => job.id !== jobId));
  }, [updateJobs]);

  const setJobStatus = useCallback((jobId: string, status: 'approved' | 'rejected') => {
    updateJobs((currentJobs) =>
      currentJobs.map((job) => job.id === jobId ? { ...job, status } : job),
    );
  }, [updateJobs]);

  const toggleSaved = useCallback(async (jobId: string) => {
    if (!user || user.role !== 'jobseeker') {
      return;
    }

    const jobPostId = Number(jobId);
    if (!Number.isInteger(jobPostId) || jobPostId < 1) {
      console.error('This job cannot be saved because it has no valid server ID.');
      return;
    }

    const existing = savedJobRecords.find((record) => record.job_id === jobPostId);
    try {
      if (existing) {
        await removeSavedJob(existing.id);
        setSavedJobRecords((current) => current.filter((record) => record.id !== existing.id));
      } else {
        const savedJob = await saveJob(jobPostId);
        setSavedJobRecords((current) => current.some((record) => record.job_id === jobPostId)
          ? current
          : [savedJob, ...current]);
      }
    } catch (error) {
      console.error('Could not update saved jobs on the server.', error);
    }
  }, [user, savedJobRecords]);

  const value = useMemo(() => ({
    jobs: jobs.map((job) => ({ ...job, isSaved: savedJobIds.has(job.id) })),
    savedJobs: savedJobListings,
    isSavedJobsLoading,
    addJob,
    updateJob,
    deleteJob,
    setJobStatus,
    toggleSaved,
  }), [jobs, savedJobIds, savedJobListings, isSavedJobsLoading, addJob, updateJob, deleteJob, setJobStatus, toggleSaved]);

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
