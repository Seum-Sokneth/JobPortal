import React, { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Building2, 
  Clock, 
  CalendarDays,
  X, 
  Sparkles, 
  Send 
} from 'lucide-react';
import { getLocalDateInputValue } from '../../utils/jobDate';
import { getJobDepartments } from '../../service/jobPostService';
import type { Department } from '../../types/jobPost';
import axios from 'axios';

// Form Data Type Definition
export interface JobFormData {
  title: string;
  department: string;
  location: string;
  postedDate: string;
  deadline: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Internship';
  experienceLevel: 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead / Executive';
  salaryMin: string;
  salaryMax: string;
  currency: string;
  description: string;
  responsibilities: string;
  qualifications: string;
  requiredTechStack: string[];
  contact: string;
  benefits: string[];
}

interface CreateJobFormProps {
  onSubmitSuccess?: (data: JobFormData) => void | Promise<void>;
  onCancel?: () => void;
  initialData?: JobFormData;
  submitLabel?: string;
  readOnlyCompanyFields?: boolean;
}

const PRESET_BENEFITS = [
  'Health Insurance',
  '401(k) / Retirement Plan',
  'Paid Time Off (PTO)',
  'Remote Work Flexibility',
  'Learning & Development Budget',
  'Gym Membership',
  'Parental Leave'
];

export const CreateJobForm: React.FC<CreateJobFormProps> = ({ onSubmitSuccess, onCancel, initialData, submitLabel = 'Publish Job', readOnlyCompanyFields = false }) => {
  const [formData, setFormData] = useState<JobFormData>(initialData ?? {
    title: '',
    department: '',
    location: '',
    postedDate: getLocalDateInputValue(),
    deadline: '',
    employmentType: 'Full-time',
    experienceLevel: 'Mid Level',
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    description: '',
    responsibilities: '',
    qualifications: '',
    requiredTechStack: [],
    contact: '',
    benefits: [],
  });

  const [currentSkill, setCurrentSkill] = useState<string>('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    getJobDepartments()
      .then((items) => {
        if (!active) return;
        setDepartments(items);
        if (items.length > 0) {
          setFormData((previous) => ({ ...previous, department: previous.department || String(items[0].id) }));
        }
      })
      .catch(() => {
        if (active) setSubmitError('Could not load job departments. Please try again later.');
      })
      .finally(() => { if (active) setIsLoadingDepartments(false); });
    return () => { active = false; };
  }, []);

  // Handle standard text / select inputs
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Skill Tags handlers
  const handleAddSkill = () => {
    const trimmed = currentSkill.trim();
    if (trimmed && !formData.requiredTechStack.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        requiredTechStack: [...prev.requiredTechStack, trimmed],
      }));
      setCurrentSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      requiredTechStack: prev.requiredTechStack.filter((s) => s !== skillToRemove),
    }));
  };

  // Benefits handlers
  const toggleBenefit = (benefit: string) => {
    setFormData((prev) => {
      const exists = prev.benefits.includes(benefit);
      return {
        ...prev,
        benefits: exists
          ? prev.benefits.filter((b) => b !== benefit)
          : [...prev.benefits, benefit],
      };
    });
  };

  // Form Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSubmitSuccess) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onSubmitSuccess(formData);
    } catch (error) {
      const validationErrors = axios.isAxiosError(error)
        ? error.response?.data?.errors as Record<string, string[]> | undefined
        : undefined;
      const messages = validationErrors ? Object.values(validationErrors).flat() : [];
      setSubmitError(messages.length
        ? messages.join(' ')
        : axios.isAxiosError(error)
          ? error.response?.data?.message ?? 'Could not create the job post.'
          : 'Could not create the job post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-purple-100 p-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-gray-100 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#6B21A8]" />
            Post a New Job
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Fill out the information below to publish a new job opening to Talent Hub.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic Information */}
        <div>
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#6B21A8]" /> Basic Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Job Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Senior Full-Stack Engineer (React / Spring Boot)"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm transition-colors"
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Department
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <select
                  name="department"
                  required
                  disabled={isLoadingDepartments || departments.length === 0}
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm bg-white transition-colors"
                >
                  {isLoadingDepartments ? <option value="">Loading departments…</option> : departments.map((department) => (
                    <option key={department.id} value={String(department.id)}>{department.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Location <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="location"
                  required
                  disabled={readOnlyCompanyFields}
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Phnom Penh, Cambodia (or Remote)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm transition-colors"
                />
              </div>
              {readOnlyCompanyFields && <p className="mt-1 text-xs text-slate-500">Update company location in your company profile.</p>}
            </div>

            {/* Posting and application dates */}
            <div>
              <label htmlFor="postedDate" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Post Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  id="postedDate"
                  type="date"
                  name="postedDate"
                  required
                  value={formData.postedDate}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="deadline" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Application Deadline <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  id="deadline"
                  type="date"
                  name="deadline"
                  required
                  min={formData.postedDate}
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm"
                />
              </div>
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Employment Type
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <select
                  name="employmentType"
                  value={formData.employmentType}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm bg-white transition-colors"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Experience Level
              </label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm bg-white transition-colors"
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Compensation Range */}
        <div>
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#6B21A8]" /> Salary & Compensation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Minimum Salary ($)
              </label>
              <input
                type="number"
                name="salaryMin"
                value={formData.salaryMin}
                onChange={handleChange}
                placeholder="e.g. 1200"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Maximum Salary ($)
              </label>
              <input
                type="number"
                name="salaryMax"
                value={formData.salaryMax}
                onChange={handleChange}
                placeholder="e.g. 2500"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Currency
              </label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm bg-white"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: About the Role */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
            About the Role <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            rows={4}
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the role, team, and what the successful candidate will do..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm transition-colors"
          />
        </div>

        {/* Section 4: Responsibilities and Qualifications */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="responsibilities"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700"
            >
              Key Responsibilities
            </label>
            <textarea
              id="responsibilities"
              name="responsibilities"
              rows={5}
              value={formData.responsibilities}
              onChange={handleChange}
              placeholder="Enter one responsibility per line..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm transition-colors focus:border-[#6B21A8] focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20"
            />
          </div>
          <div>
            <label
              htmlFor="qualifications"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700"
            >
              Required Qualifications
            </label>
            <textarea
              id="qualifications"
              name="qualifications"
              rows={5}
              value={formData.qualifications}
              onChange={handleChange}
              placeholder="Enter one qualification per line..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm transition-colors focus:border-[#6B21A8] focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20"
            />
          </div>
        </div>

        {/* Section 5: Required Tech Stack */}
        <div>
          <label htmlFor="requiredTechStack" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
            Required Tech Stack
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              id="requiredTechStack"
              value={currentSkill}
              onChange={(e) => setCurrentSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="Add a technology, e.g. React.js or PostgreSQL"
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20 focus:border-[#6B21A8] text-sm"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2.5 bg-purple-50 text-[#6B21A8] font-semibold text-sm rounded-xl hover:bg-purple-100 transition-colors"
            >
              Add Skill
            </button>
          </div>

          {/* Skill Badges */}
          <div className="flex flex-wrap gap-2">
            {formData.requiredTechStack.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#6B21A8] text-xs font-semibold border border-purple-100"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-red-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Section 6: Contact */}
        <div>
          <label
            htmlFor="contact"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700"
          >
            Contact <span className="text-red-500">*</span>
          </label>
          <input
            id="contact"
            name="contact"
            type="text"
            required
            disabled={readOnlyCompanyFields}
            value={formData.contact}
            onChange={handleChange}
            placeholder="Email address or phone number for applicants"
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm transition-colors focus:border-[#6B21A8] focus:outline-none focus:ring-2 focus:ring-[#6B21A8]/20"
          />
          {readOnlyCompanyFields && <p className="mt-1 text-xs text-slate-500">Update company contact in your company profile.</p>}
        </div>

        {/* Section 7: Benefits Checkboxes */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">
            Perks & Benefits
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_BENEFITS.map((benefit) => {
              const isSelected = formData.benefits.includes(benefit);
              return (
                <button
                  key={benefit}
                  type="button"
                  onClick={() => toggleBenefit(benefit)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                    isSelected
                      ? 'bg-[#6B21A8] text-white border-[#6B21A8] shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {isSelected ? '✓ ' : '+ '}
                  {benefit}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Footer Actions */}
        {submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{submitError}</p>}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting || isLoadingDepartments || departments.length === 0}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#6B21A8] hover:bg-[#581c87] transition-all shadow-md flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="w-4 h-4" /> {isSubmitting ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJobForm;
