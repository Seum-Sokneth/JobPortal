import React, { useState } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  CircleCheck,
  CircleX,
  GraduationCap,
  Search,
  Trash2,
  Users,
} from 'lucide-react';

// Types
export type UserRole = 'JOB_SEEKER' | 'EMPLOYER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joinedDate: string;
  // Specific to Job Seekers
  headline?: string;
  skills?: string[];
  // Specific to Employers / Companies
  companyName?: string;
  companyLogo?: string;
  location?: string;
  employeeCount?: number;
}

// Sample Data
const initialUsers: UserAccount[] = [
  {
    id: 'usr_1',
    name: 'Sarah Connor',
    email: 'sarah.c@gmail.com',
    role: 'JOB_SEEKER',
    status: 'ACTIVE',
    joinedDate: '2026-01-12',
    headline: 'Senior Full Stack Developer (React / Node)',
    skills: ['React', 'TypeScript', 'Node.js', 'Tailwind'],
  },
  {
    id: 'usr_2',
    name: 'Alex Rivera',
    email: 'alex.r@acme.corp',
    role: 'EMPLOYER',
    status: 'ACTIVE',
    joinedDate: '2025-11-04',
    companyName: 'Acme Corporation',
    companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=150&auto=format&fit=crop&q=80',
    location: 'San Francisco, CA',
    employeeCount: 250,
  },
  {
    id: 'usr_3',
    name: 'Michael Chen',
    email: 'm.chen@devmail.io',
    role: 'JOB_SEEKER',
    status: 'ACTIVE',
    joinedDate: '2026-02-01',
    headline: 'UI/UX Designer & Frontend Engineer',
    skills: ['Figma', 'React', 'Tailwind CSS'],
  },
  {
    id: 'usr_4',
    name: 'Elena Rostova',
    email: 'contact@nexusdynamics.io',
    role: 'EMPLOYER',
    status: 'PENDING',
    joinedDate: '2026-03-10',
    companyName: 'Nexus Dynamics',
    companyLogo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=80',
    location: 'New York, NY',
    employeeCount: 120,
  },
  {
    id: 'usr_5',
    name: 'David Kim',
    email: 'david.k@gmail.com',
    role: 'JOB_SEEKER',
    status: 'SUSPENDED',
    joinedDate: '2025-08-19',
    headline: 'DevOps & Cloud Architect',
    skills: ['AWS', 'Docker', 'Kubernetes'],
  },
  {
    id: 'usr_6',
    name: 'Marcus Vance',
    email: 'careers@ecospherelabs.com',
    role: 'EMPLOYER',
    status: 'ACTIVE',
    joinedDate: '2025-09-30',
    companyName: 'EcoSphere Labs',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80',
    location: 'Austin, TX',
    employeeCount: 45,
  },
];

type ActiveTab = 'ALL' | 'JOB_SEEKERS' | 'COMPANIES';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserAccount[]>(initialUsers);
  const [activeTab, setActiveTab] = useState<ActiveTab>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Dashboard Summary Metrics
  const totalUsers = users.length;
  const totalJobSeekers = users.filter((u) => u.role === 'JOB_SEEKER').length;
  const totalCompanies = users.filter((u) => u.role === 'EMPLOYER').length;
  const pendingApprovals = users.filter((u) => u.status === 'PENDING').length;

  // Status Change Handler
  const handleToggleStatus = (id: string, newStatus: UserStatus) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? { ...user, status: newStatus } : user))
    );
  };

  // Delete User
  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      setUsers((prev) => prev.filter((user) => user.id !== id));
    }
  };

  // Filtering Logic
  const filteredUsers = users.filter((user) => {
    // Tab Filter
    if (activeTab === 'JOB_SEEKERS' && user.role !== 'JOB_SEEKER') return false;
    if (activeTab === 'COMPANIES' && user.role !== 'EMPLOYER') return false;

    // Status Filter
    if (selectedStatus !== 'ALL' && user.status !== selectedStatus) return false;

    // Search Term Filter
    const term = searchTerm.toLowerCase();
    const matchesName = user.name.toLowerCase().includes(term);
    const matchesEmail = user.email.toLowerCase().includes(term);
    const matchesCompany = user.companyName?.toLowerCase().includes(term);

    return matchesName || matchesEmail || Boolean(matchesCompany);
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Overview</h1>
          <p className="text-gray-500 mt-1">Manage all system users, job seekers, and registered companies</p>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total System Users</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalUsers}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Job Seekers</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalJobSeekers}</h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Companies</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalCompanies}</h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Approvals</p>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">{pendingApprovals}</h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <BriefcaseBusiness className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Controls Header */}
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Nav Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'ALL'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                All Accounts ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('JOB_SEEKERS')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'JOB_SEEKERS'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Job Seekers ({totalJobSeekers})
              </button>
              <button
                onClick={() => setActiveTab('COMPANIES')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'COMPANIES'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Companies ({totalCompanies})
              </button>
            </div>

            {/* Filter and Search Inputs */}
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search name, email, company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64"
                />
              </div>

              {/* Status Select */}
              <div className="relative flex items-center">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {/* User / Company Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500">
                  <th className="py-3 px-6">Entity / User</th>
                  <th className="py-3 px-6">Type & Role</th>
                  <th className="py-3 px-6">Details</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Joined Date</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Name / Profile Header */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {user.role === 'EMPLOYER' && user.companyLogo ? (
                            <img
                              src={user.companyLogo}
                              alt={user.companyName}
                              className="w-10 h-10 rounded-xl object-cover border border-gray-100"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                              {user.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">
                              {user.role === 'EMPLOYER' ? user.companyName : user.name}
                            </p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-4 px-6">
                        {user.role === 'JOB_SEEKER' ? (
                          <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-full inline-flex items-center gap-1">
                            <GraduationCap className="w-3.5 h-3.5" />
                            Job Seeker
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            Employer
                          </span>
                        )}
                      </td>

                      {/* Specialized Info column */}
                      <td className="py-4 px-6 text-xs text-gray-600 max-w-xs truncate">
                        {user.role === 'JOB_SEEKER' ? (
                          <div>
                            <p className="font-medium text-gray-800 truncate">{user.headline}</p>
                            <p className="text-gray-400 mt-0.5">{user.skills?.join(', ')}</p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium text-gray-800">{user.location}</p>
                            <p className="text-gray-400 mt-0.5">{user.employeeCount} staff members</p>
                          </div>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium inline-block ${
                            user.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700'
                              : user.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 animate-pulse'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>

                      {/* Date Joined */}
                      <td className="py-4 px-6 text-xs text-gray-500">{user.joinedDate}</td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {user.status === 'PENDING' && (
                            <button
                              onClick={() => handleToggleStatus(user.id, 'ACTIVE')}
                              title="Approve User"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <CircleCheck className="w-5 h-5" />
                            </button>
                          )}

                          {user.status === 'ACTIVE' ? (
                            <button
                              onClick={() => handleToggleStatus(user.id, 'SUSPENDED')}
                              title="Suspend Account"
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            >
                              <CircleX className="w-5 h-5" />
                            </button>
                          ) : user.status === 'SUSPENDED' ? (
                            <button
                              onClick={() => handleToggleStatus(user.id, 'ACTIVE')}
                              title="Reactivate Account"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <CircleCheck className="w-5 h-5" />
                            </button>
                          ) : null}

                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            title="Delete Record"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      No matching records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};