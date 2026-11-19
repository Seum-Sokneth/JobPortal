import React, { useState } from 'react';
import { JobCard } from './JobCard';
import { Sparkles } from 'lucide-react';
import { useJobs } from '../context/JobContext';

export const JobListSection: React.FC = () => {
  const { jobs, toggleSaved } = useJobs();
  const [activeTab, setActiveTab] = useState<string>('All');

  const filterTabs = ['All', 'Full-Time','Internship', 'Remote', 'Contract'];

  const filteredJobs = jobs.filter((job) => job.status === 'approved').filter((job) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Remote') return job.location.toLowerCase().includes('remote');
    return job.type === activeTab;
  });

  return (
    <section className="py-16 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
        {/* Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 text-sm font-semibold mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Latest Opportunities</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">Featured Job Openings</h2>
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