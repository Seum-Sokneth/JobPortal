import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export type Role = 'Seeker' | 'Employer';
export interface RegisterFormState {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
}

export default function App() {
  const [formData, setFormData] = useState<RegisterFormState>({
    name: '',
    email: '',
    password: '',
    role: 'Seeker',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submittedData, setSubmittedData] = useState<RegisterFormState | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setSubmittedData(formData);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-6 sm:p-8 border border-slate-100">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">JobPortal</h1>
          <p className="text-xs text-slate-500 mt-1">Connecting talent with opportunity</p>
        </div>
        {submittedData ? (
          <div className="space-y-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg p-4 text-sm">
            <p className="font-semibold text-emerald-800">Registration Submitted!</p>
            <div className="space-y-1 text-slate-700">
              <p><span className="font-medium text-slate-900">Name:</span> {submittedData.name}</p>
              <p><span className="font-medium text-slate-900">Email:</span> {submittedData.email}</p>
              <p><span className="font-medium text-slate-900">Role:</span> {submittedData.role}</p>
            </div>
            <button
              onClick={() => setSubmittedData(null)}
              className="mt-2 text-xs text-indigo-600 underline font-medium"
            >
              Reset Form
            </button>
            <Link
              to="/login"
              className="block w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-center font-medium text-sm rounded-xl transition-colors"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Role Switcher */}
            <div>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'Seeker' }))}
                  className={`py-2 text-sm font-medium rounded-md transition-all ${
                    formData.role === 'Seeker'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Job Seeker
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'Employer' }))}
                  className={`py-2 text-sm font-medium rounded-md transition-all ${
                    formData.role === 'Employer'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Employer
                </button>
              </div>
            </div>

            {/* Name Input */}
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className={`w-full px-4 py-3 text-sm text-slate-900 bg-slate-50 rounded-xl border focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 ${
                  errors.name
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-slate-200 focus:ring-indigo-600 focus:border-indigo-600'
                }`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.name}</p>}
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className={`w-full px-4 py-3 text-sm text-slate-900 bg-slate-50 rounded-xl border focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 ${
                  errors.email
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-slate-200 focus:ring-indigo-600 focus:border-indigo-600'
                }`}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.email}</p>}
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full pl-4 pr-11 py-3 text-sm text-slate-900 bg-slate-50 rounded-xl border focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-slate-200 focus:ring-indigo-600 focus:border-indigo-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.password}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.99]"
            >
              Register as {formData.role}
            </button>
          </form>
        )}
        {!submittedData && (
          <div className="mt-8 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
              Sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}