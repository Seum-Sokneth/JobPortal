import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Bell, 
  Bookmark, 
  Menu, 
  X, 
  PlusCircle,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/Authcontext';

// --- Types ---
export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

interface NavbarProps {
  onPostJobClick?: () => void;
}


// --- Navigation Links ---
const navLinks: NavItem[] = [
     { label: 'Home', href: '/' },
    { label: 'Companies', href: '/companies' },

];

export const Navbar: React.FC<NavbarProps> = ({ onPostJobClick }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="flex items-center space-x-2 text-indigo-600 font-bold text-xl tracking-tight">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Briefcase className="h-6 w-6 text-indigo-600" />
              </div>
              <span>Job<span className="text-slate-900">Portal</span></span>
            </a>
          </div>

          {/* Centered Desktop Navigation Links */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center space-x-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (user?.role === 'employer' || user?.role === 'admin') && (
              <Link to="/dashboard" className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop Right Action Area */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Employer CTA or Jobseeker Saved Jobs */}
                {user.role === 'employer' ? (
                  <Link
                    to="/dashboard/create-job"
                    onClick={onPostJobClick}
                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Post a Job</span>
                  </Link>
                ) : user.role === 'jobseeker' ? (
                  <>
                    <a
                      href="/saved-jobs"
                      className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
                      aria-label="Saved Jobs"
                    >
                      <Bookmark className="h-5 w-5" />
                    </a>
                    <Link
                      to="/profile"
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
                    >
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                      Profile
                    </Link>
                  </>
                ) : null}

                {/* Notifications */}
                <button 
                  aria-label="Notifications"
                  className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-indigo-600 rounded-full ring-2 ring-white" />
                </button>

              </>
            ) : (
              /* Unauthenticated State */
              <div className="flex items-center space-x-3">
                <a
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 transition-colors"
                >
                  Sign In
                </a>
                <a
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Register
                </a>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (user?.role === 'employer' || user?.role === 'admin') && (
              <Link
                to="/dashboard"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-3 px-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                {user.role === 'jobseeker' ? (
                  <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    My Profile
                  </Link>
                ) : (
                  <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Dashboard</Link>
                )}
                <Link to="/applications" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">Applications</Link>
                <button onClick={handleSignOut} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <a
                  href="/login"
                  className="w-full text-center px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Sign In
                </a>
                <a
                  href="/register"
                  className="w-full text-center px-4 py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Register
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
