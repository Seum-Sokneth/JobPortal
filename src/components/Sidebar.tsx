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
    <aside className="sticky top-16 h-[calc(100vh-4rem)] w-64 shrink-0 self-start bg-white border-r border-purple-100/60 flex flex-col justify-between p-6 select-none">
      {/* Top Header Section */}
      <div>
        <div className="pb-6 border-b border-purple-100/60 mb-6">
          <h1 className="text-2xl font-bold text-[#23063c] tracking-tight">
           JobPortal
          </h1>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-3">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={currentTab === item.id ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150 ease-in-out ${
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
      <div className="bg-[#F3EEFA] border border-purple-100/80 rounded-2xl p-3 flex items-center justify-between shadow-sm">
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
