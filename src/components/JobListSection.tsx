import React, { useEffect, useState } from 'react';
import { JobCard } from './JobCard';
import { Sparkles } from 'lucide-react';
import { useJobs } from '../context/JobContext';
import { getJobPosts } from '../service/jobPostService';
import type { Job } from '../types/job';
import { mapJobPost } from '../utils/jobPostMapper';
import type { HeroSearchFilters } from '../pages/Hero';

interface JobListSectionProps {
  searchFilters?: HeroSearchFilters;
}

export const JobListSection: React.FC<JobListSectionProps> = ({
  searchFilters = { keyword: '', location: '', category: '' },
}) => {
  const { jobs: localJobs, toggleSaved } = useJobs();
  const [apiJobs, setApiJobs] = useState<Job[]>([]);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState<string>('All');

  useEffect(() => {
    let active = true;
    getJobPosts()
      .then((posts) => {
        if (active) setApiJobs(posts.map(mapJobPost));
      })
      .catch(() => {
        if (active) setLoadError('Could not load job posts from the server.');
      });
    return () => { active = false; };
  }, []);

  const jobs = apiJobs.length > 0
    ? apiJobs
    : localJobs.filter((job) => job.status === 'approved');

  const filterTabs = ['All', 'Full-Time', 'Internship', 'Remote', 'Part-Time'];

  const filteredJobs = jobs.filter((job) => {
    const keyword = searchFilters.keyword.trim().toLowerCase();
    const location = searchFilters.location.trim().toLowerCase();
    const category = searchFilters.category.trim().toLowerCase();
    const searchableText = [
      job.title,
      job.company,
      job.category,
      job.location,
      ...(job.tags ?? []),
      ...(job.techStack ?? []),
      job.description ?? '',
    ].join(' ').toLowerCase();

    if (keyword && !searchableText.includes(keyword)) return false;
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (category) {
      const categoryAliases: Record<string, string[]> = {
        'technology & it': ['technology', 'software', 'engineering', 'it', 'developer'],
        'software engineering': ['software', 'engineering', 'developer'],
        'marketing & sales': ['marketing', 'sales'],
        'finance & accounting': ['finance', 'accounting'],
        'design & creative': ['design', 'creative', 'ui/ux'],
      };
      const matches = categoryAliases[category] ?? [category];
      if (!matches.some((term) => job.category.toLowerCase().includes(term))) return false;
    }

    if (activeTab === 'Remote') return job.location.toLowerCase().includes('remote');
    if (activeTab !== 'All' && job.type !== activeTab) return false;
    return true;
  });

  return (
    <section id="job-listings" className="scroll-mt-20 py-16 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
        {/* Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 text-sm font-semibold mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Latest Opportunities</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">{searchFilters.keyword || searchFilters.location || searchFilters.category ? 'Search Results' : 'Featured Job Openings'}</h2>
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center space-x-1 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm self-start md:self-auto">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
    
        {/* Job Grid */}
        {loadError && <p role="status" className="mb-4 text-sm text-amber-700">{loadError} Showing saved sample listings instead.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onSelect={(id) => console.log('View Job Details:', id)}
              onToggleSave={toggleSaved}
            />
          ))}
        </div>
        {filteredJobs.length === 0 && (
          <p className="py-10 text-center text-slate-600">No jobs match your search. Try changing your keywords or filters.</p>
        )}

        {/* Load More CTA */}
        <div className="mt-12 text-center">
          <button className="px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors shadow-sm">
            Load More Positions
          </button>
        </div>

      </div>
    </section>
  );
};

export default JobListSection;
