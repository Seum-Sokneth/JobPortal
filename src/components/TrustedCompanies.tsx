import React from 'react';

// --- Types ---
export interface CompanyLogo {
  id: string;
  name: string;
  logoUrl?: string; // Optional image URL
}

export interface TrustedCompaniesProps {
  title?: string;
  companies?: CompanyLogo[];
}

// --- Default Companies (using SVG/Text Placeholders) ---
const DEFAULT_COMPANIES: CompanyLogo[] = [
  { id: '1', name: 'Google' },
  { id: '2', name: 'Microsoft' },
  { id: '3', name: 'Amazon' },
  { id: '4', name: 'Spotify' },
  { id: '5', name: 'Slack' },
  { id: '6', name: 'Airbnb' },
  { id: '7', name: 'Netflix' },
  { id: '8', name: 'Uber' },
];

export const TrustedCompanies: React.FC<TrustedCompaniesProps> = ({
  title = "Trusted by 4,000+ top companies worldwide",
  companies = DEFAULT_COMPANIES,
}) => {
  // Duplicate array to enable seamless infinite loop animation
  const duplicatedCompanies = [...companies, ...companies];

  return (
    <section className="py-12 bg-white border-y border-slate-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8">
        <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </p>
      </div>

      {/* Marquee Animation Container */}
      <div className="relative w-full overflow-hidden flex items-center">
        {/* Left Fade Gradient */}
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />

        {/* Scrolling Track */}
        <div className="flex w-max animate-infinite-scroll hover:[animation-play-state:paused]">
          {duplicatedCompanies.map((company, idx) => (
            <div
              key={`${company.id}-${idx}`}
              className="flex items-center justify-center px-8 sm:px-12 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer"
            >
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="h-8 sm:h-10 w-auto object-contain"
                />
              ) : (
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-700 hover:text-indigo-600">
                  {company.name}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Right Fade Gradient */}
        <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
      </div>
    </section>
  );
};

export default TrustedCompanies;