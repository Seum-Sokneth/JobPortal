import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaTelegramPlane } from "react-icons/fa";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { getCompanies, getCompany } from '../service/companyService';
import type { Company as ApiCompany } from '../types/company';

export interface Company {
  id: string;
  name: string;
  logoUrl: string;
  industry: string;
  location: string;
  employeeCount: number;
  contactEmail: string;
  contactTelegram: string;
  description: string;
  website?: string;
  isHiring?: boolean;
}

const toCompanyView = (company: ApiCompany): Company => ({
  id: String(company.id), name: company.name,
  logoUrl: company.logo_url || company.logo_company || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&background=eef2ff&color=3730a3`,
  industry: company.title || 'Company', location: company.location || 'Location not provided',
  employeeCount: Number(company.total_employee) || 0,
  contactEmail: company.contact || '',
  contactTelegram: company.contact_telegram || '',
  description: company.description || '',
  website: company.website || undefined,
  isHiring: Number(company.active_job_posts_count) > 0,
});

export const CompanyGrid: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCompanies()
      .then((items) => setCompanies(items.map(toCompanyView)))
      .catch(() => setError('Could not load companies. Please try again later.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 py-8">
      {/* Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Explore Companies</h2>
          <p className="text-gray-500 mt-1">Discover leading employers across top tech hubs</p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search company, industry, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? <p className="py-12 text-center text-gray-500">Loading companies…</p> : error ? (
        <p role="alert" className="py-12 text-center text-red-600">{error}</p>
      ) : filteredCompanies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <Building2 className="w-12 h-12 mx-auto text-gray-400 mb-2" />
          <p className="text-gray-600 font-medium">No companies found matching "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};

/* Individual Company Card Component */
export const CompanyCard: React.FC<{ company: Company }> = ({ company }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between p-6 group">
      <div>
        {/* Top Header: Logo, Name & Badge */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <img
              src={company.logoUrl}
              alt={`${company.name} logo`}
              className="w-14 h-14 rounded-xl object-cover border border-gray-100 shadow-sm group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-blue-600 transition-colors">
                {company.name}
              </h3>
              <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2.5 py-0.5 rounded-full inline-block mt-1">
                {company.industry}
              </span>
            </div>
          </div>

          {company.isHiring && (
            <span className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Hiring
            </span>
          )}
        </div>

        {/* Company website */}
        {company.website && (
          <a
            href={/^https?:\/\//i.test(company.website) ? company.website : `https://${company.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
          >
            Visit my website
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}

        {/* Company Details */}
        <div className="space-y-2.5 py-4 border-t border-b border-gray-100 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="truncate">{company.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400 shrink-0" />
            <span>{company.employeeCount.toLocaleString()} Employees</span>
          </div>

          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-gray-400 shrink-0" />
            <a
              href={`mailto:${company.contactEmail}`}
              className="text-gray-600 hover:text-blue-600 truncate transition-colors"
            >
              {company.contactEmail}
            </a>
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-6 flex items-center gap-3">
        <a
          href={company.contactTelegram
            ? (/^https?:\/\//i.test(company.contactTelegram)
              ? company.contactTelegram
              : `https://t.me/${company.contactTelegram.replace(/^@/, '')}`)
            : `mailto:${company.contactEmail}`}
          target={company.contactTelegram ? '_blank' : undefined}
          rel={company.contactTelegram ? 'noreferrer' : undefined}
          className="flex-1 text-center py-2.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl border border-gray-200 transition-colors"
        >
          Contact Us
        </a>
        <Link
          to={`/companies/${company.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm shadow-blue-200"
        >
          <span>View Profile</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export const CompanyProfile: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!companyId) return;
    let active = true;
    getCompany(companyId)
      .then((item) => { if (active) setCompany(toCompanyView(item)); })
      .catch(() => { if (active) setCompany(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [companyId]);

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-8 text-gray-600">Loading company profile…</main>;

  if (!company) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8">
        <p className="text-gray-700">Company not found.</p>
        <Link to="/companies" className="mt-4 inline-flex items-center gap-2 text-blue-600 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to companies
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/companies" className="mb-6 inline-flex items-center gap-2 text-blue-600 hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to companies
      </Link>
      <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={company.logoUrl}
            alt={`${company.name} logo`}
            className="h-20 w-20 rounded-xl border border-gray-100 object-cover"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{company.name}</h1>
            <p className="mt-2 text-blue-600">{company.industry}</p>
          </div>
        </div>
        {company.description && (
          <section className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900">About the company</h2>
            <p className="mt-2 whitespace-pre-wrap text-gray-600">{company.description}</p>
          </section>
        )}
        <div className="mt-6 space-y-3 border-t border-gray-100 pt-6 text-sm text-gray-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {company.location}
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            {company.employeeCount.toLocaleString()} employees
          </p>
          <a
            href={`mailto:${company.contactEmail}`}
            className="flex items-center gap-2 text-blue-600 hover:underline"
          >
            <Mail className="h-4 w-4" />
            {company.contactEmail}
          </a>
          {company.contactTelegram && (
            <a
              href={/^https?:\/\//i.test(company.contactTelegram) ? company.contactTelegram : `https://t.me/${company.contactTelegram.replace(/^@/, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-blue-600 hover:underline"
            >
              <span aria-hidden="true"><FaTelegramPlane /></span>
              {company.contactTelegram}
            </a>
          )}
        </div>
      </article>
    </main>
  );
};
