import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const DATABASE_NAME = "jobPortalApplicationDatabase";
const DATABASE_VERSION = 1;
const APPLICATIONS_STORE = "applications";

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  employerEmail: string;
  applicantId: string;
  fullName: string;
  email: string;
  phone: string;
  coverLetter: string;
  resume: File;
  requiredQualifications: string[];
  requiredTechStack: string[];
  appliedAt: string;
}

interface ApplicationContextValue {
  applications: JobApplication[];
  isLoading: boolean;
  error: string | null;
  addApplication: (application: JobApplication) => Promise<void>;
}

const ApplicationContext = createContext<ApplicationContextValue | undefined>(
  undefined,
);
let databasePromise: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("Your browser does not support application storage."));
  }

  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(APPLICATIONS_STORE)) {
          database.createObjectStore(APPLICATIONS_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        databasePromise = undefined;
        reject(request.error ?? new Error("Could not open application storage."));
      };
      request.onblocked = () => {
        databasePromise = undefined;
        reject(new Error("Application storage is blocked by another browser tab."));
      };
    });
  }

  return databasePromise;
}

function readApplications(database: IDBDatabase): Promise<JobApplication[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(APPLICATIONS_STORE, "readonly");
    const request = transaction.objectStore(APPLICATIONS_STORE).getAll();
    let applications: JobApplication[] = [];

    request.onsuccess = () => {
      applications = request.result as JobApplication[];
    };
    transaction.oncomplete = () => resolve(applications);
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not load applications."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Loading applications was cancelled."));
  });
}

function storeApplication(
  database: IDBDatabase,
  application: JobApplication,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(APPLICATIONS_STORE, "readwrite");
    transaction.objectStore(APPLICATIONS_STORE).add(application);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not save this application."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Saving this application was cancelled."));
  });
}

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    void openDatabase()
      .then(readApplications)
      .then((savedApplications) => {
        if (isMounted) setApplications(savedApplications);
      })
      .catch((loadError: unknown) => {
        console.error("Could not load saved applications.", loadError);
        if (isMounted) {
          setError("Applications could not be loaded. Please refresh and try again.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const addApplication = useCallback(async (application: JobApplication) => {
    try {
      const database = await openDatabase();
      await storeApplication(database, application);
      setApplications((currentApplications) => [
        application,
        ...currentApplications,
      ]);
      setError(null);
    } catch (saveError) {
      console.error("Could not save application.", saveError);
      throw new Error("Your application could not be saved. Please try again.");
    }
  }, []);

  const value = useMemo(
    () => ({ applications, isLoading, error, addApplication }),
    [applications, isLoading, error, addApplication],
  );

  return (
    <ApplicationContext.Provider value={value}>
      {children}
    </ApplicationContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useApplications(): ApplicationContextValue {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplications must be used within an ApplicationProvider.");
  }
  return context;
}
