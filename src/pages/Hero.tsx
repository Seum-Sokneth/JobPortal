import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Briefcase, 
  TrendingUp, 
  ArrowRight 
} from 'lucide-react';
import heroBackground from '../assets/images/Back.webp';

// --- Exported Interfaces ---
export interface HeroSearchFilters {
  keyword: string;
  location: string;
  category: string;
}

export interface HeroSectionProps {
  onSearch?: (filters: HeroSearchFilters) => void;
  defaultKeyword?: string;
  defaultLocation?: string;
  defaultCategory?: string;
}

// --- Data Constants ---
const CATEGORIES: string[] = [
  'All Categories',
  'Technology & IT',
  'Software Engineering',
  'Marketing & Sales',
  'Finance & Accounting',
  'Design & Creative',
];

const POPULAR_TAGS: string[] = [
  'Full-Stack Developer', 
  'Back-end Engineering', 
  'QA Testing', 
  'Web  Developer', 
  'UI/UX Design'
];

/**
 * HeroSection Component
 * A responsive header section with search capabilities for Job Portal web applications.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearch,
  defaultKeyword = '',
  defaultLocation = '',
  defaultCategory = '',
}) => {
  const [keyword, setKeyword] = useState<string>(defaultKeyword);
  const [location, setLocation] = useState<string>(defaultLocation);
  const [category, setCategory] = useState<string>(defaultCategory);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ keyword, location, category });
    }
  };

  const handleTagClick = (tag: string) => {
    setKeyword(tag);
    if (onSearch) {
      onSearch({ keyword: tag, location, category });
    }
  };

  return (
    <section className="relative min-h-[580px] overflow-hidden bg-white pt-12 pb-20">
      <div
        aria-hidden="true"
        className="hero-illustration-motion pointer-events-none absolute -inset-y-2 inset-x-0 bg-top bg-no-repeat brightness-110"
        style={{ backgroundImage: `url(${heroBackground})`, backgroundSize: '100% auto' }}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Main Headlines */}
        <div className="w-full space-y-4 text-left lg:max-w-[62%]">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-5xl">
            Find the Job That Fits Your <span className="text-indigo-600">Future</span>
          </h1>

          <p className="text-base font-normal leading-relaxed text-slate-600 sm:text-lg">
            Discover thousands of career opportunities from top-rated companies worldwide. Search by position, technology, or location.
          </p>
        </div>

        {/* Search Form */}
        <div className="mt-8 w-full lg:max-w-[62%]">
          <form
            onSubmit={handleSubmit}
            className="bg-white p-3 sm:p-4 rounded-2xl shadow-xl  grid grid-cols-1 md:grid-cols-12 gap-3 border"
          >
            {/* Keyword Input */}
            <div className="md:col-span-4 flex items-center bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
              <Search className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, tech stack, key..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Location Input */}
            <div className="md:col-span-3 flex items-center bg-slate-50 rounded-xl px-3 py-2.5 border-2 border-slate-100 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
              <MapPin className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Category Select */}
            <div className="md:col-span-3 flex items-center bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
              <Briefcase className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-700 focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Action Button */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-full min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-md hover:shadow-indigo-200 flex items-center justify-center space-x-2"
              >
                <span>Search</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Popular Tag Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-start gap-2 text-xs text-slate-500 sm:text-sm">
            <span className="font-medium text-slate-700">Popular Searches:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 transition-colors border text-black"
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (onSearch) {
                  onSearch({ keyword, location, category });
                } else {
                  document.getElementById('job-listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-700"
            >
              Explore Jobs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/companies"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50"
            >
              Explore Companies
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Platform Metrics */}
        {/* <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto pt-8 border-t border-slate-200/60">
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">12,500+</p>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Live Job Openings</p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">4,200+</p>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Hiring Companies</p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">98%</p>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Success Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">24h</p>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Avg. Response Time</p>
          </div>
        </div> */}

      </div>
    </section>
  );
};

export default HeroSection;
