import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { registerUser } from "../../service/authService";
import { useAuth, type AuthUser } from "../../context/Authcontext";

import type { RegisterRequest } from "../../types/auth";

export type Role = "seeker" | "employer";

interface FormErrors {
  name?: string;
  email?: string;
  company_name?: string;
  phone?: string;
  password?: string;
  confirm_password?: string;
}

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form state
  const [formData, setFormData] = useState<RegisterRequest>({
    name: "",
    email: "",
    role: "seeker",
    company_name: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setMessage("");
  };

  // Validate form
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (formData.role === "employer" && !formData.company_name?.trim()) {
      newErrors.company_name = "Company name is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = "Please confirm your password";
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit registration API
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    setMessage("");

    try {
      const requestData: RegisterRequest = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        company_name:
          formData.role === "employer"
            ? formData.company_name?.trim() || null
            : null,
        phone: formData.phone?.trim() || null,
      };

      // Call Laravel API
      const response = await registerUser(requestData);

      // Save token and authenticated user
      const authenticatedUser: AuthUser = {
        ...response.data,
        role: response.data.role === "seeker" ? "jobseeker" : response.data.role,
        phone: response.seeker_profile?.phone ?? null,
      };
      login(response.token, authenticatedUser);

      setMessage(response.message);

      // Redirect based on Laravel role
      navigate(authenticatedUser.role === "employer" ? "/dashboard" : "/profile", { replace: true });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const serverErrors = error.response?.data?.errors;

        if (serverErrors) {
          const formattedErrors: FormErrors = {};

          Object.keys(serverErrors).forEach((key) => {
            const field = key as keyof FormErrors;
            const messages = serverErrors[key];

            if (
              field in formattedErrors ||
              [
                "name",
                "email",
                "company_name",
                "phone",
                "password",
                "confirm_password",
              ].includes(key)
            ) {
              formattedErrors[field] = Array.isArray(messages)
                ? messages[0]
                : String(messages);
            }
          });

          setErrors(formattedErrors);
        } else {
          setMessage(
            error.response?.data?.message ||
              "Registration failed. Please try again.",
          );
        }
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-6 sm:p-8 border border-slate-100">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 mb-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            JobPortal
          </h1>

          <p className="text-xs text-slate-500 mt-1">
            Connecting talent with opportunity
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setFormData((prev) => ({
                  ...prev,
                  role: "seeker",
                }));
                setErrors({});
              }}
              className={`py-2 text-sm font-medium rounded-md transition-all ${
                formData.role === "seeker"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Job Seeker
            </button>

            <button
              type="button"
              onClick={() => {
                setFormData((prev) => ({
                  ...prev,
                  role: "employer",
                }));
                setErrors({});
              }}
              className={`py-2 text-sm font-medium rounded-md transition-all ${
                formData.role === "employer"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Company
            </button>
          </div>

          {/* Full Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full px-4 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />

            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className="w-full px-4 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />

            {errors.email && (
              <p className="text-xs text-red-500 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Company Name - Employer Only */}
          {formData.role === "employer" && (
            <div>
              <label
                htmlFor="company_name"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
              >
                Company Name
              </label>

              <input
                id="company_name"
                type="text"
                name="company_name"
                value={formData.company_name ?? ""}
                onChange={handleChange}
                placeholder="ABC Technology"
                className="w-full px-4 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />

              {errors.company_name && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.company_name}
                </p>
              )}
            </div>
          )}

          {/* Phone */}
          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
            >
              Phone Number
            </label>

            <input
              id="phone"
              type="text"
              name="phone"
              value={formData.phone ?? ""}
              onChange={handleChange}
              placeholder="012345678"
              className="w-full px-4 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />

            {errors.phone && (
              <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="w-full pl-4 pr-14 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-4 text-xs text-slate-500"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className="text-xs text-red-500 mt-1">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirm_password"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="confirm_password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="Confirm password"
                className="w-full pl-4 pr-14 py-3 text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-4 text-xs text-slate-500"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.confirm_password && (
              <p className="text-xs text-red-500 mt-1">
                {errors.confirm_password}
              </p>
            )}
          </div>

          {/* API Error Message */}
          {message && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium text-sm rounded-xl shadow-lg transition-all duration-200"
          >
            {loading
              ? "Registering..."
              : `Register as ${formData.role === "seeker" ? "Job Seeker" : "Employer"}`}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-8 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
