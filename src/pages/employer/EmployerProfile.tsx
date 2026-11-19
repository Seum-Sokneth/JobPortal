import React, { useState } from 'react';
import type { ChangeEvent } from 'react';
import { Check, Image, Mail, MapPin, Pencil, Users } from 'lucide-react';

export interface EmployerProfileData {
  companyName: string;
  logoUrl: string;
  location: string;
  employeeCount: number;
  contactEmail: string;
  description: string;
}

const initialProfile: EmployerProfileData = {
  companyName: 'Acme Corporation',
  logoUrl: 'https://via.placeholder.com/150',
  location: 'San Francisco, CA',
  employeeCount: 250,
  contactEmail: 'contact@acme.corp',
  description: 'Building the future of digital innovation and seamless cloud tools.',
};

export const EmployerProfile: React.FC = () => {
  const [profile, setProfile] = useState<EmployerProfileData>(initialProfile);
  const [formData, setFormData] = useState<EmployerProfileData>(initialProfile);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Handle text and number inputs
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'employeeCount' ? Number(value) || 0 : value,
    }));
  };

  // Handle company logo image preview
  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, logoUrl: imageUrl }));
    }
  };

  // Save changes
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(formData);
    setIsEditing(false);
  };

  // Cancel edit mode
  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto my-10 p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
      {/* Header Bar */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-800">Employer Profile</h1>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
          >
            <Pencil className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <Check className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Profile Form / View */}
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Logo Upload Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
            <div className="flex items-center gap-4">
              <img
                src={formData.logoUrl}
                alt="Logo Preview"
                className="w-20 h-20 rounded-xl object-cover border border-gray-200"
              />
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg border hover:bg-gray-200 transition-colors text-sm">
                <Image className="w-5 h-5 text-gray-500" />
                Upload New Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Grid Layout for Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Total Employees */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Employees</label>
              <input
                type="number"
                name="employeeCount"
                min="1"
                value={formData.employeeCount}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Contact Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">About Company</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </form>
      ) : (
        /* Preview View */
        <div className="space-y-6">
          <div className="flex items-center gap-5">
            <img
              src={profile.logoUrl}
              alt={profile.companyName}
              className="w-24 h-24 rounded-2xl object-cover border border-gray-100 shadow-sm"
            />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{profile.companyName}</h2>
              <p className="text-gray-500 mt-1 max-w-lg">{profile.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <MapPin className="w-6 h-6 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500 font-medium">Location</p>
                <p className="text-sm font-semibold text-gray-800">{profile.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Users className="w-6 h-6 text-green-500" />
              <div>
                <p className="text-xs text-gray-500 font-medium">Employees</p>
                <p className="text-sm font-semibold text-gray-800">{profile.employeeCount} staff</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Mail className="w-6 h-6 text-purple-500" />
              <div>
                <p className="text-xs text-gray-500 font-medium">Contact Email</p>
                <a 
                  href={`mailto:${profile.contactEmail}`} 
                  className="text-sm font-semibold text-blue-600 hover:underline truncate block max-w-[150px]"
                >
                  {profile.contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};