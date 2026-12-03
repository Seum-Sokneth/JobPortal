import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Bookmark, 
  Menu, 
  X, 
  UserRound,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/Authcontext';
import { getCompanies } from '../service/companyService';
import { getSiteSetting, type SiteSetting } from '../service/settingService';

// --- Types ---
export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

// --- Navigation Links ---
const navLinks: NavItem[] = [
     { label: 'Home', href: '/' },
    { label: 'Companies', href: '/companies' },
    { label: 'About Us', href: '/about-us' },
    { label: 'Contact Us', href: '/contact' },

];

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null);
  const [siteSetting, setSiteSetting] = useState<SiteSetting | null>(null);
  const profilePath = user?.role === 'jobseeker'
    ? '/profile'
    : user?.role === 'employer'
      ? '/dashboard/edit-profile'
      : '/account';

  useEffect(() => {
    let active = true;
    const loadSiteSetting = async () => {
      try {
        const setting = await getSiteSetting();
        if (active) setSiteSetting(setting);
      } catch {
        if (active) setSiteSetting(null);
      }
    };

    const handleSiteSettingUpdated = () => {
      void loadSiteSetting();
    };

    void loadSiteSetting();
    window.addEventListener('site-settings-updated', handleSiteSettingUpdated);
    return () => {
      active = false;
      window.removeEventListener('site-settings-updated', handleSiteSettingUpdated);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadCompanyLogo = async () => {
      if (user?.role !== 'employer') {
        setCompanyLogoUrl(null);
        return;
      }

      try {
        const companies = await getCompanies();
        if (!active) return;
        const ownCompany = companies.find(
          (company) => Number(company.employer_id) === Number(user.id),
        );
        setCompanyLogoUrl(ownCompany?.logo_url || ownCompany?.logo_company || null);
      } catch {
        if (active) setCompanyLogoUrl(null);
      }
    };

    const handleCompanyProfileUpdated = () => {
      void loadCompanyLogo();
    };

    void loadCompanyLogo();
    window.addEventListener('company-profile-updated', handleCompanyProfileUpdated);

    return () => {
      active = false;
      window.removeEventListener('company-profile-updated', handleCompanyProfileUpdated);
    };
  }, [user?.id, user?.role, location.pathname]);

  const profileImageUrl = user?.role === 'employer'
    ? companyLogoUrl
    : user?.profile_image_url;

  const handleSignOut = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const handleNavClick = (href: string) => {
    setIsMobileMenuOpen(false);
    if (href === '/' && window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="flex items-center space-x-2 font-bold text-xl tracking-tight text-slate-900">
              {siteSetting?.logo_url ? (
                <img src={siteSetting.logo_url} alt="" className="h-10 w-10 rounded-lg object-contain" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">J</span>
              )}
              <span>{siteSetting?.title || 'JobPortal'}</span>
            </a>
          </div>

          {/* Centered Desktop Navigation Links */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center space-x-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => handleNavClick(link.href)}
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
                {user.role === 'jobseeker' ? (
                  <Link
                    to="/saved-jobs"
                    className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
                    aria-label="Saved Jobs"
                  >
                    <Bookmark className="h-5 w-5" />
                  </Link>
                ) : null}

                <Link
                  to={profilePath}
                  aria-label="My Profile"
                  title="My Profile"
                  className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
                >
                  {profileImageUrl ? (
                    <img
                      src={profileImageUrl}
                      alt=""
                      className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <span>Profile</span>
                </Link>

                {/* Notifications */}
                {/* <button 
                  aria-label="Notifications"
                  className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-indigo-600 rounded-full ring-2 ring-white" />
                </button> */}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 border-2"
                >
                  {/* <LogOut className="h-4 w-4" aria-hidden="true" /> */}
                  Sign Out
                </button>

              </>
            ) : (
              /* Unauthenticated State */
              <div className="flex items-center space-x-3">
                <a
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 transition-colors"
                >
                 Login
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
                onClick={() => handleNavClick(link.href)}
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
                  {profileImageUrl ? (
                    <img
                      src={profileImageUrl}
                      alt=""
                      className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <Link to={profilePath} onClick={() => setIsMobileMenuOpen(false)} className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">
                  {profileImageUrl ? (
                    <img src={profileImageUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                  ) : (
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                  )}
                  My Profile
                </Link>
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
