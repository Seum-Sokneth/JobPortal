import React, { useState, useMemo } from 'react';
import { Search, MapPin, Building2, SlidersHorizontal } from 'lucide-react';
import { JobFilterSidebar } from './JobFilterSidebar';
import type { FilterState, JobItem } from '../types/filterJob';

const MOCK_DATA: JobItem[] = [
  {
    id: '1',
    title: 'Senior React Developer',
    company: 'TechCorp',
    location: 'Remote',
    type: 'Full-Time',
    experienceLevel: 'Senior Level',
    category: 'Software Engineering',
    salaryMin: 80000,
    salaryMax: 110000,
    postedAt: '2h ago',
    tags: ['React', 'TypeScript', 'Tailwind'],
  },
  {
    id: '2',
    title: 'Java Spring Boot Engineer',
    company: 'Fintech Inc',
    location: 'Phnom Penh',
    type: 'Full-Time',
    experienceLevel: 'Mid Level',
    category: 'Software Engineering',
    salaryMin: 50000,
    salaryMax: 75000,
    postedAt: '1d ago',
    tags: ['Java', 'Spring Boot', 'PostgreSQL'],
  },
  {
    id: '3',
    title: 'UI/UX Designer',
    company: 'Creative Agency',
    location: 'Remote',
    type: 'Contract',
    experienceLevel: 'Entry Level',
    category: 'Design & Creative',
    salaryMin: 35000,
    salaryMax: 50000,
    postedAt: '3d ago',
    tags: ['Figma', 'UI Design'],
  },
];

const createDefaultFilters = (): FilterState => ({
  searchQuery: '',
  category: '',
  jobTypes: [],
  experienceLevels: [],
  minSalary: 0,
});

export const FilterableJobList: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>(() => createDefaultFilters());
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  const handleResetFilters = () => {
    setFilters(createDefaultFilters());
    setIsMobileFilterOpen(false);
  };

  // Filter Calculation Logic
  const filteredJobs = useMemo(() => {
    return MOCK_DATA.filter((job) => {
      // Search Query Filter
      if (
        filters.searchQuery &&
        !job.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
        !job.company.toLowerCase().includes(filters.searchQuery.toLowerCase())
      ) {
        return false;
      }

      // Category Filter
      if (filters.category && job.category !== filters.category) return false;

      // Job Type Filter
      if (filters.jobTypes.length > 0 && !filters.jobTypes.includes(job.type)) {
        return false;
      }

      // Experience Level Filter
      if (
        filters.experienceLevels.length > 0 &&
        !filters.experienceLevels.includes(job.experienceLevel)
      ) {
        return false;
      }

      // Salary Filter
      if (job.salaryMin < filters.minSalary) return false;

      return true;
    });
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Top Search Input */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 flex items-center bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500">
          <Search className="h-5 w-5 text-slate-400 mr-2" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="Search by title or company..."
            className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setIsMobileFilterOpen(true)}
          className="md:hidden flex items-center space-x-2 bg-indigo-600 text-white px-4 py-3 rounded-xl font-semibold text-sm"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
        </button>
      </div>

      <div className="flex gap-8">
        {/* Filter Sidebar */}
        <JobFilterSidebar
          filters={filters}
          setFilters={setFilters}
          onReset={handleResetFilters}
          isOpenMobile={isMobileFilterOpen}
          onCloseMobile={() => setIsMobileFilterOpen(false)}
        />

        {/* Job Listings Grid */}
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-center text-sm text-slate-500">
            <span>Showing <strong>{filteredJobs.length}</strong> jobs</span>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500">No jobs match your selected filters.</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 text-sm text-indigo-600 font-semibold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all shadow-sm hover:shadow-md flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {job.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  <div className="flex items-center space-x-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{job.company}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                  </div>
                </div>

                <div className="flex sm:flex-col justify-between items-end gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    ${(job.salaryMin / 1000).toFixed(0)}k - ${(job.salaryMax / 1000).toFixed(0)}k / year
                  </span>
                  <button className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-colors">
                    Apply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterableJobList;