import { useLayoutEffect, type ReactNode } from "react";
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
import Footer from "./components/Footer";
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
import SeekerProfile from "./pages/seeker/SeekerProfile";
import ReviewResume from "./pages/employer/ReviewResume";
import SavedJobs from "./pages/seeker/SavedJobs";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Setting from "./pages/Setting";
import { getCompanies } from "./service/companyService";
import { createJobPost, getJobDepartments } from "./service/jobPostService";

function RoutePlaceholder({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-slate-600">This page is ready for its content.</p>
    </main>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function JobDetailRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const job = (location.state as { job?: Job } | null)?.job;

  return <JobDetailView job={job} onBack={() => navigate(-1)} />;
}

function DashboardIndex() {
  const { user } = useAuth();
  return user?.role === "admin" ? (
    <AdminDashboard />
  ) : (
    <Navigate to="/dashboard/create-job" replace />
  );
}

function AccountProfile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="space-y-4">
          <div>
            <dt className="text-sm font-medium text-slate-500">Name</dt>
            <dd className="mt-1 text-base text-slate-900">{user.name}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Email</dt>
            <dd className="mt-1 text-base text-slate-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Account type</dt>
            <dd className="mt-1 text-base capitalize text-slate-900">
              {user.role === "jobseeker" ? "Job seeker" : user.role}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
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

  const handleSubmit = async (data: JobFormData) => {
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

    if (!user) throw new Error("Please sign in before creating a job post.");
    const [companies, departments] = await Promise.all([
      getCompanies(),
      getJobDepartments(),
    ]);
    const company = companies.find(
      (item) => Number(item.employer_id) === Number(user.id),
    );
    if (!company)
      throw new Error("Create your company profile before posting a job.");
    const department = departments.find(
      (item) => item.id === Number(data.department),
    );
    if (!department) throw new Error("Select a valid job department.");

    const experienceLevelMap: Record<JobFormData["experienceLevel"], string> = {
      "Entry Level": "entry-level",
      "Mid Level": "mid-level",
      "Senior Level": "senior-level",
      "Lead / Executive": "executive",
    };
    const createdPost = await createJobPost({
      company_id: company.id,
      department_id: department.id,
      job_name: data.title.trim(),
      post_date: data.postedDate,
      deadline: data.deadline,
      employment_type: data.employmentType,
      experience_level: experienceLevelMap[data.experienceLevel],
      minimum_salary: data.salaryMin ? Number(data.salaryMin) : null,
      maximum_salary: data.salaryMax ? Number(data.salaryMax) : null,
      about_role: data.description.trim(),
      responsibilities: data.responsibilities.trim(),
      required_qualifications: data.qualifications.trim(),
      tech_stack: data.requiredTechStack.join(", "),
      currency: data.currency,
      benefits: data.benefits.join(", "),
    });

    addJob({
      id: String(createdPost.id),
      title: data.title,
      company: company.name,
      companyId: company.id,
      departmentId: department.id,
      location: data.location || company.location || "Location not provided",
      type: typeMap[data.employmentType],
      category: department.name,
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
      experienceLevel: data.experienceLevel,
      postedBy: user.email,
      description: data.description,
      responsibilities: parseLines(data.responsibilities),
      qualifications: parseLines(data.qualifications),
      requirements: parseLines(data.qualifications),
      contact: data.contact.trim() || company.contact,
      benefits: data.benefits,
    });
    navigate("/dashboard");
  };

  return <CreateJobForm onSubmitSuccess={handleSubmit} />;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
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
            path="settings"
            element={
              <RequireRole roles={["admin"]}>
                <Setting />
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
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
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
        <Route
          path="/account"
          element={
            <RequireRole roles={["admin"]}>
              <AccountProfile />
            </RequireRole>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
