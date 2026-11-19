import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  Search,
  Users,
} from 'lucide-react';

export interface Company {
  id: string;
  name: string;
  logoUrl: string;
  industry: string;
  location: string;
  employeeCount: number;
  contactEmail: string;
  description: string;
  isHiring?: boolean;
}

const sampleCompanies: Company[] = [
  {
    id: '1',
    name: 'Acme Corporation',
    logoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=150&auto=format&fit=crop&q=80',
    industry: 'Cloud Infrastructure',
    location: 'San Francisco, CA',
    employeeCount: 250,
    contactEmail: 'contact@acme.corp',
    description: 'Building next-generation cloud automation tools for enterprise developers.',
    isHiring: true,
  },
  {
    id: '2',
    name: 'Nexus Dynamics',
    logoUrl: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=80',
    industry: 'Fintech & AI',
    location: 'New York, NY',
    employeeCount: 120,
    contactEmail: 'careers@nexusdynamics.io',
    description: 'Empowering algorithmic trading strategies with cutting-edge real-time AI.',
    isHiring: true,
  },
  {
    id: '3',
    name: 'EcoSphere Labs',
    logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80',
    industry: 'CleanTech',
    location: 'Austin, TX',
    employeeCount: 45,
    contactEmail: 'hello@ecospherelabs.com',
    description: 'Developing sustainable hardware and smart software for clean energy monitoring.',
    isHiring: false,
  },
  {
    id: '4',
    name: 'Pulse Health',
    logoUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=150&auto=format&fit=crop&q=80',
    industry: 'HealthTech',
    location: 'Boston, MA',
    employeeCount: 500,
    contactEmail: 'info@pulsehealth.org',
    description: 'Connecting patients and clinicians through scalable telemedicine platforms.',
    isHiring: true,
  },
];

export const CompanyGrid: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [companies] = useState<Company[]>(sampleCompanies);

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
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
      {filteredCompanies.length > 0 ? (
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

        {/* Description */}
        <p className="text-gray-600 text-sm line-clamp-2 mb-6">
          {company.description}
        </p>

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
          href={`mailto:${company.contactEmail}`}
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
  const company = sampleCompanies.find((item) => item.id === companyId);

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
        <p className="mt-6 text-gray-600">{company.description}</p>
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
        </div>
      </article>
    </main>
  );
};