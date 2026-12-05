import React, { useEffect, useState } from 'react';
import 'flag-icons/css/flag-icons.min.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Bookmark, 
  Menu, 
  X, 
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/Authcontext';
import { getCompanies } from '../service/companyService';
import { getSiteSetting, type SiteSetting } from '../service/settingService';
import { useLanguage, type Language } from '../context/LanguageContext';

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

const languageLabels: Record<Language, string> = { en: 'English', km: '\u{1781}\u{17d2}\u{1798}\u{17c2}\u{179a}' };

function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm" aria-label="Choose language">
      {(['en', 'km'] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors ${language === option ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          <span
            aria-hidden="true"
            className={`fi fi-${option === 'en' ? 'gb' : 'kh'}`}
          />
          <span>{languageLabels[option]}</span>
        </button>
      ))}
    </div>
  );
}

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null);
  const [siteSetting, setSiteSetting] = useState<SiteSetting | null>(null);
  const { t } = useLanguage();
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
    <nav className="sticky top-0 z-55 border-b border-slate-200 bg-white shadow-sm">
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
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => handleNavClick(link.href)}
                aria-current={location.pathname === link.href ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-blue-600 after:transition-transform after:duration-200 after:content-[''] hover:text-blue-600 hover:after:scale-x-100 ${location.pathname === link.href ? 'text-blue-600 after:scale-x-100' : 'text-slate-700'}`}
              >
                {t(({ Home: 'home', Companies: 'companies', 'About Us': 'about', 'Contact Us': 'contact' } as const)[link.label as 'Home' | 'Companies' | 'About Us' | 'Contact Us'])}
              </Link>
            ))}
            {isAuthenticated && (user?.role === 'employer' || user?.role === 'admin') && (
              <Link to="/dashboard" className="relative shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-blue-600 after:transition-transform after:duration-200 after:content-[''] hover:text-blue-600 hover:after:scale-x-100">
                {t('dashboard')}
              </Link>
            )}
          </div>

          {/* Desktop Right Action Area */}
          <div className="hidden shrink-0 items-center gap-3 whitespace-nowrap md:flex">
            <LanguageSwitcher />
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
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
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
                  <span>{t('profile')}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border-2 px-2 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  {/* <LogOut className="h-4 w-4" aria-hidden="true" /> */}
                  {t('signOut')}
                </button>

              </>
            ) : (
              /* Unauthenticated State */
              <div className="flex items-center space-x-3">
                <a
                  href="/login"
                  className="whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-indigo-600"
                >
                 {t('login')}
                </a>
                <a
                  href="/register"
                  className="whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                >
                  {t('register')}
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
          <LanguageSwitcher />
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="block whitespace-nowrap rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                onClick={() => handleNavClick(link.href)}
              >
                {t(({ Home: 'home', Companies: 'companies', 'About Us': 'about', 'Contact Us': 'contact' } as const)[link.label as 'Home' | 'Companies' | 'About Us' | 'Contact Us'])}
              </Link>
            ))}
            {isAuthenticated && (user?.role === 'employer' || user?.role === 'admin') && (
              <Link
                to="/dashboard"
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('dashboard')}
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
                  {t('signOut')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <a
                  href="/login"
                  className="w-full text-center px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t('signIn')}
                </a>
                <a
                  href="/register"
                  className="w-full text-center px-4 py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {t('register')}
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
