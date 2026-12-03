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
  const scrollingCompanies = [...companies, ...companies];

  return (
    <section id="trusted-companies" className="scroll-mt-20 overflow-hidden border-y border-slate-100 bg-white py-12">
      <div className="mx-auto mb-8 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 sm:text-base">
          {title}
        </h2>
      </div>

      {companies.length > 0 ? (
        <div className="relative flex w-full items-center overflow-hidden">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-12 bg-gradient-to-r from-white to-transparent sm:w-24" />
          <div className="flex w-max animate-infinite-scroll">
            {scrollingCompanies.map((company, index) => (
              <div
                key={`${company.id}-${index}`}
                className="flex min-w-36 items-center justify-center gap-3 px-6 py-2 sm:min-w-44 sm:px-10"
              >
                {company.logoUrl && (
                  <img
                    src={company.logoUrl}
                    alt={`${company.name} logo`}
                    loading="lazy"
                    className="h-10 w-12 shrink-0 object-contain sm:h-12 sm:w-14"
                  />
                )}
                <span className="whitespace-nowrap text-base font-bold tracking-tight text-slate-600 sm:text-lg">
                  {company.name}
                </span>
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-12 bg-gradient-to-l from-white to-transparent sm:w-24" />
        </div>
      ) : (
        <p className="px-4 text-center text-sm text-slate-500">Company logos and names will appear here.</p>
      )}
    </section>
  );
};

export default TrustedCompanies;
