import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';
import { 
  PlusCircle, 
  ListOrdered, 
  UserCog, 
  Pencil, 
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  ClipboardList,
  Settings as SettingsIcon,
} from 'lucide-react';

// Define navigation tab types
export type NavTab = 'create-job' | 'view-applications' | 'manage-jobs' | 'edit-profile' | 'admin-dashboard' | 'review-jobs' | 'site-settings';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ElementType;
}

interface SidebarProps {
  activeTab?: NavTab;
  onTabChange?: (tab: NavTab) => void;
  onLogout?: () => void;
  onEditProfileClick?: () => void;
}

const navItems: NavItem[] = [
  { id: 'create-job', label: 'Create Job', icon: PlusCircle },
  { id: 'manage-jobs', label: 'Manage Jobs', icon: ListOrdered },
  { id: 'view-applications', label: 'Review Applications', icon: ClipboardList },
  { id: 'edit-profile', label: 'Edit Profile', icon: UserCog },
];
const adminNavItems: NavItem[] = [
  { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
  { id: 'review-jobs', label: 'Review Job Posts', icon: ShieldCheck },
  { id: 'site-settings', label: 'Settings', icon: SettingsIcon },
];

const navPaths: Record<NavTab, string> = {
  'create-job': '/dashboard/create-job',
  'view-applications': '/dashboard/view-applications',
  'manage-jobs': '/dashboard/manage-jobs',
  'edit-profile': '/dashboard/edit-profile',
  'admin-dashboard': '/dashboard/admin',
  'review-jobs': '/dashboard/review-jobs',
  'site-settings': '/dashboard/settings',
};

const pathTabs: Record<string, NavTab> = {
  '/dashboard/create-job': 'create-job',
  '/dashboard/view-applications': 'view-applications',
  '/dashboard/applications': 'view-applications',
  '/dashboard/manage-jobs': 'manage-jobs',
  '/dashboard/edit-profile': 'edit-profile',
  '/dashboard/admin': 'admin-dashboard',
  '/dashboard/review-jobs': 'review-jobs',
  '/dashboard/settings': 'site-settings',
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab: externalActiveTab,
  onTabChange,
  onLogout,
  onEditProfileClick,
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const currentTab = externalActiveTab ?? pathTabs[pathname];
  const visibleNavItems = user?.role === 'admin' ? adminNavItems : navItems;

  const handleSelect = (id: NavTab) => {
    if (onTabChange) {
      onTabChange(id);
    }
    navigate(navPaths[id]);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    logout();
    navigate('/');
  };

  return (
    <aside className="sticky top-16 z-30 flex w-full shrink-0 flex-col justify-between self-start border-b border-purple-100/60 bg-white p-3 select-none md:h-[calc(100vh-4rem)] md:w-64 md:border-b-0 md:border-r md:p-6">
      {/* Top Header Section */}
      <div>
        <div className="mb-3 border-b border-purple-100/60 pb-3 md:mb-6 md:pb-6">
          <h1 className="text-xl font-bold tracking-tight text-[#23063c] md:text-2xl">
           JobPortal
          </h1>
        </div>

        {/* Navigation Menu */}
        <nav className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:space-y-3 md:overflow-visible md:pb-0">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={currentTab === item.id ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`flex w-auto min-w-max items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ease-in-out md:w-full md:gap-3.5 md:px-4 md:py-3 ${
                  isActive
                    ? 'text-[#6B21A8] bg-purple-50/70 shadow-sm font-semibold'
                    : 'text-gray-600 hover:text-[#653cb2]'
                }`}
              >
                <Icon 
                  className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-[#6B21A8]' : 'text-slate-600'
                  }`} 
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Profile Card */}
      <div className="mt-3 hidden items-center justify-between rounded-2xl border border-purple-100/80 bg-[#F3EEFA] p-3 shadow-sm md:mt-0 md:flex">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-white text-purple-700 flex items-center justify-center font-bold border border-white">
              {user?.name.charAt(0) ?? '?'}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-gray-900 truncate leading-tight">
              {user?.name ?? 'Guest'}
            </span>
            {user?.role !== 'employer' && user?.role !== 'admin' && (
              <span className="text-[11px] text-purple-400 font-medium truncate">
                {user?.email ?? ''}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 pl-1">
          <button
            onClick={onEditProfileClick}
            title="Edit Profile"
            className="p-1 text-purple-400 hover:text-[#6B21A8] hover:bg-purple-200/40 rounded-md transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1 text-purple-400 hover:text-red-500 hover:bg-purple-200/40 rounded-md transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
