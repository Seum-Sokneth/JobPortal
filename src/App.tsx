import type { ReactNode } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Home from "./pages/Home";
import { Navbar } from "./components/Navbar";
import JobDetailView from "./pages/JobDetailView";
import Dashboard from "./pages/Dashboard";
import CreateJobForm from "./pages/employer/CreateJobForm";
import type { Job } from "./types/job";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import { useAuth, type AuthUser } from "./context/Authcontext";
import { useJobs } from "./context/JobContext";
import type { JobFormData } from "./pages/employer/CreateJobForm";
import AdminJobReview from "./pages/admin/AdminJobReview";
import ManageJob from "./pages/employer/ManageJob";
import { EmployerProfile } from "./pages/employer/EmployerProfile";
import { CompanyGrid, CompanyProfile } from "./pages/CompanyGrid";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import SeekerProfile from "./pages/SeekerProfile";
import ReviewResume from "./pages/employer/ReviewResume";
import SavedJobs from "./pages/SavedJobs";

function RoutePlaceholder({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-slate-600">This page is ready for its content.</p>
    </main>
  );
}

function JobDetailRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const job = (location.state as { job?: Job } | null)?.job;

  if (!job) {
    return (
      <RoutePlaceholder title="Job details are unavailable. Open a job from the listings." />
    );
  }

  return <JobDetailView job={job} onBack={() => navigate(-1)} />;
}

function DashboardIndex() {
  const { user } = useAuth();
  return user?.role === "admin"
    ? <AdminDashboard />
    : <Navigate to="/dashboard/create-job" replace />;
}

function RequireRole({
  roles,
  children,
}: {
  roles: AuthUser["role"][];
  children: ReactNode;
}) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function CreateJobRoute() {
  const { addJob } = useJobs();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (data: JobFormData) => {
    const parseLines = (value: string) =>
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    const typeMap: Record<JobFormData["employmentType"], Job["type"]> = {
      "Full-time": "Full-Time",
      "Part-time": "Part-Time",
      Contract: "Contract",
      Remote: "Remote",
      Internship: "Internship",
    };
    const currencyMap: Record<string, string> = {
      USD: "$",
      EUR: "€",
      GBP: "£",
    };

    addJob({
      id: `job-${Date.now()}`,
      title: data.title,
      company: user?.name ?? "Demo Employer",
      location: data.location,
      type: typeMap[data.employmentType],
      category: data.department,
      salary: {
        min: Number(data.salaryMin) || 0,
        max: Number(data.salaryMax) || 0,
        currency: currencyMap[data.currency] ?? data.currency,
        period: "year",
      },
      postedAt: "Just now",
      postedDate: data.postedDate,
      deadline: data.deadline,
      tags: data.requiredTechStack,
      techStack: data.requiredTechStack,
      isFeatured: false,
      isSaved: false,
      status: "pending",
      postedBy: user?.email ?? "employer@demo.com",
      description: data.description,
      responsibilities: parseLines(data.responsibilities),
      qualifications: parseLines(data.qualifications),
      requirements: parseLines(data.qualifications),
      contact: data.contact.trim(),
    });
    navigate("/dashboard");
  };

  return <CreateJobForm onSubmitSuccess={handleSubmit} />;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs/:jobId" element={<JobDetailRoute />} />
        <Route
          path="/dashboard"
          element={
            <RequireRole roles={["employer", "admin"]}>
              <Dashboard />
            </RequireRole>
          }
        >
          <Route index element={<DashboardIndex />} />
          <Route
            path="admin"
            element={
              <RequireRole roles={["admin"]}>
                <AdminDashboard />
              </RequireRole>
            }
          />
          <Route
            path="create-job"
            element={
              <RequireRole roles={["employer"]}>
                <CreateJobRoute />
              </RequireRole>
            }
          />
          <Route
            path="review-jobs"
            element={
              <RequireRole roles={["admin"]}>
                <AdminJobReview />
              </RequireRole>
            }
          />
          <Route
            path="applications"
            element={<RoutePlaceholder title="View Applications" />}
          />
          <Route
            path="view-applications"
            element={
              <RequireRole roles={["employer"]}>
                <ReviewResume />
              </RequireRole>
            }
          />
          <Route
            path="manage-jobs"
            element={
              <RequireRole roles={["employer"]}>
                <ManageJob />
              </RequireRole>
            }
          />
          <Route
            path="edit-profile"
            element={
              <RequireRole roles={["employer"]}>
                <EmployerProfile />
              </RequireRole>
            }
          />
        </Route>
        <Route path="/jobs" element={<RoutePlaceholder title="Find Jobs" />} />
        <Route path="/companies" element={<CompanyGrid />} />
        <Route path="/companies/:companyId" element={<CompanyProfile />} />
        <Route
          path="/salaries"
          element={<RoutePlaceholder title="Salaries" />}
        />
        <Route
          path="/advice"
          element={<RoutePlaceholder title="Career Advice" />}
        />
        <Route
          path="/saved-jobs"
          element={
            <RequireRole roles={["jobseeker"]}>
              <SavedJobs />
            </RequireRole>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireRole roles={["jobseeker"]}>
              <SeekerProfile />
            </RequireRole>
          }
        />
        <Route
          path="/applications"
          element={<RoutePlaceholder title="Applications" />}
        />
        <Route
          path="/settings"
          element={<RoutePlaceholder title="Account Settings" />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
