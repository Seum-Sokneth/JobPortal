import React, { useEffect, useState } from 'react';
import { getCompanies } from '../service/companyService';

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

export const TrustedCompanies: React.FC<TrustedCompaniesProps> = ({
  title = "Companies hiring on JobPortal",
  companies: suppliedCompanies,
}) => {
  const [apiCompanies, setApiCompanies] = useState<CompanyLogo[]>([]);

  useEffect(() => {
    if (suppliedCompanies) return;

    let active = true;
    getCompanies()
      .then((results) => {
        if (!active) return;
        setApiCompanies(results
          .filter((company) => company.name.trim().length > 0)
          .map((company) => ({
            id: String(company.id),
            name: company.name,
            logoUrl: company.logo_url || undefined,
          })));
      })
      .catch((error: unknown) => {
        console.error('Could not load trusted companies.', error);
        if (active) setApiCompanies([]);
      });

    return () => { active = false; };
  }, [suppliedCompanies]);

  const companies = suppliedCompanies ?? apiCompanies;

  // Duplicate array to enable seamless infinite loop animation
  const duplicatedCompanies = [...companies, ...companies];

  if (companies.length === 0) return null;

  return (
    <section className="py-12 bg-white border-y border-slate-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8">
        <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider">
          {title}
        </p>
      </div>

      {/* Marquee Animation Container */}
      <div className="relative w-full overflow-hidden flex items-center">
        {/* Left Fade Gradient */}
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />

        {/* Scrolling Track */}
        <div className="flex w-max animate-infinite-scroll">
          {duplicatedCompanies.map((company, idx) => (
            <div
              key={`${company.id}-${idx}`}
              className="flex min-w-36 items-center justify-center px-8 py-2 sm:min-w-44 sm:px-12"
            >
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  loading="lazy"
                  className="h-10 max-w-40 object-contain sm:h-12 sm:max-w-48"
                />
              ) : (
                <span className="text-xl sm:text-2xl font-bold tracking-tight">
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
