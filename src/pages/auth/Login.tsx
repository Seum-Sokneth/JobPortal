import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/Authcontext';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, user } = useAuth();
  const requestedPath = location.state?.from;
  const redirectTo = user?.role === 'jobseeker'
    ? '/profile'
    : typeof requestedPath === 'string'
      && requestedPath.startsWith('/')
      && !requestedPath.startsWith('//')
      ? requestedPath
      : user?.role === 'employer' || user?.role === 'admin' ? '/dashboard' : '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [authError, setAuthError] = useState('');

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      if (isAuthenticated) {
        navigate(redirectTo, { replace: true });
        return;
      }

      const demoUsers = [
        {
          email: 'employer@demo.com',
          password: 'employer123',
          id: 'employer-demo-001',
          name: 'Demo Employer',
          role: 'employer' as const,
        },
        {
          email: 'seeker@demo.com',
          password: 'seeker123',
          id: 'seeker-demo-001',
          name: 'Demo Job Seeker',
          role: 'jobseeker' as const,
        },
        {
          email: 'admin@demo.com',
          password: 'admin123',
          id: 'admin-demo-001',
          name: 'Demo Admin',
          role: 'admin' as const,
        },
      ];
      const demoUser = demoUsers.find(
        (account) => account.email === email.trim().toLowerCase() && account.password === password,
      );

      if (!demoUser) {
        setAuthError('Invalid demo credentials. Use one of the demo accounts below.');
        return;
      }

      login(`demo-${demoUser.role}-session`, {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        role: demoUser.role,
      });
      navigate(
        typeof requestedPath === 'string'
          && requestedPath.startsWith('/')
          && !requestedPath.startsWith('//')
          && demoUser.role !== 'jobseeker'
          ? requestedPath
          : demoUser.role === 'jobseeker'
            ? '/profile'
            : '/dashboard',
        { replace: true },
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-6 sm:p-8 border border-slate-100">
        
        {/* Centered Logo Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 mb-3">
            {/* Briefcase Icon Logo */}
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">JobPortal</h1>
          <p className="text-xs text-slate-500 mt-1">Connecting talent with opportunity</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {authError && (
            <p role="alert" className="text-sm text-red-600">{authError}</p>
          )}
          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={`w-full px-4 py-3 text-sm text-slate-900 bg-slate-50 rounded-xl border ${
                  errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-indigo-600 focus:border-indigo-600'
                } focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200`}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <a href="#" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-4 pr-11 py-3 text-sm text-slate-900 bg-slate-50 rounded-xl border ${
                  errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-indigo-600 focus:border-indigo-600'
                } focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.03 10.03 0 012.122-.163c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m-2.735-1.129a3 3 0 11-4.243-4.243" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-500 mt-1.5 font-medium">{errors.password}</p>
            )}
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-600 cursor-pointer select-none">
              Remember me on this device
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.99]"
          >
            Log In
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">Demo accounts</p>
          <p className="mt-2">Employer: employer@demo.com / employer123</p>
          <p className="mt-1">Job seeker: seeker@demo.com / seeker123</p>
          <p className="mt-1">Admin: admin@demo.com / admin123</p>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}