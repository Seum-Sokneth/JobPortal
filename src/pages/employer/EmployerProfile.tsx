import React, { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Check, Image, Mail, MapPin, Pencil, Users } from "lucide-react";
import { useAuth } from "../../context/Authcontext";
import { createCompany, getCompanies, updateCompany } from "../../service/companyService";
import type { Company } from "../../types/company";

const emptyCompany: Omit<Company, "id" | "employer_id"> = {
  name: "", logo_company: null, title: "", total_employee: 0,
  location: "", contact: "", contact_telegram: "", status: "pending", website: "", description: "",
};

export const EmployerProfile: React.FC = () => {
  const { user } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [formData, setFormData] = useState(emptyCompany);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCompanies()
      .then((companies) => {
        if (!active) return;
        const ownCompany = companies.find((item) => item.employer_id === user?.id);
        if (ownCompany) {
          setCompany(ownCompany);
          setFormData({
            name: ownCompany.name ?? "", logo_company: ownCompany.logo_company,
            title: ownCompany.title ?? "", total_employee: Number(ownCompany.total_employee) || 0,
            location: ownCompany.location ?? "", contact: ownCompany.contact ?? "",
            contact_telegram: ownCompany.contact_telegram ?? "",
            status: ownCompany.status ?? "pending", website: ownCompany.website ?? "",
            description: ownCompany.description ?? "",
          });
          setLogoPreview(ownCompany.logo_url || ownCompany.logo_company);
        } else {
          // New employer accounts have an employer profile, but no company row yet.
          setIsEditing(true);
        }
      })
      .catch(() => { if (active) setError("Could not load your company profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: name === "total_employee" ? Number(value) || 0 : value }));
  };

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setError("");
    try {
      const values = {
        employer_id: user.id,
        name: formData.name,
        title: formData.title,
        total_employee: formData.total_employee,
        location: formData.location,
        contact: formData.contact,
        contact_telegram: formData.contact_telegram,
        status: formData.status,
        website: formData.website,
        description: formData.description,
      };
      const response = company
        ? await updateCompany(company.id, values, logoFile)
        : await createCompany(values, logoFile);
      // Some API responses omit status even though the create request includes it.
      // Keep the submitted status visible until the next profile fetch.
      const saved = { ...response, status: response.status || values.status };
      setCompany(saved);
      setFormData({ ...formData, logo_company: saved.logo_company });
      setLogoPreview(saved.logo_url || saved.logo_company);
      setLogoFile(null);
      setIsEditing(false);
      window.dispatchEvent(new Event("company-profile-updated"));
    } catch (error) {
      const validationErrors = axios.isAxiosError(error)
        ? error.response?.data?.errors as Record<string, string[]> | undefined
        : undefined;
      const messages = validationErrors ? Object.values(validationErrors).flat() : [];
      setError(messages.length
        ? messages.join(" ")
        : "Could not save your company profile. Please check the fields and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="mx-auto my-10 max-w-3xl text-gray-600">Loading company profile…</p>;
  return (
    <section className="mx-auto my-10 max-w-3xl rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
      <div className="mb-6 flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-800">Employer Profile</h1>
        {!isEditing ? <button onClick={() => setIsEditing(true)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"><Pencil className="h-4 w-4" />Edit Profile</button> : <div className="flex gap-2">{company && <button onClick={() => { setFormData({ name: company.name ?? "", logo_company: company.logo_company, title: company.title ?? "", total_employee: Number(company.total_employee) || 0, location: company.location ?? "", contact: company.contact ?? "", contact_telegram: company.contact_telegram ?? "", status: company.status ?? "pending", website: company.website ?? "", description: company.description ?? "" }); setLogoPreview(company.logo_url || company.logo_company); setLogoFile(null); setIsEditing(false); setError(""); }} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>}<button form="company-profile-form" type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"><Check className="h-4 w-4" />{saving ? "Saving…" : company ? "Save Changes" : "Create Company Profile"}</button></div>}
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {isEditing ? (
        <form id="company-profile-form" onSubmit={handleSave} className="space-y-5">
          <div><label className="mb-2 block text-sm font-medium">Company Logo</label><div className="flex items-center gap-4">{logoPreview && <img src={logoPreview} alt="Company logo preview" className="h-20 w-20 rounded-xl border object-cover" />}<label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-gray-50 px-4 py-2 text-sm"><Image className="h-5 w-5" />Upload logo<input type="file" accept="image/*" onChange={handleLogo} className="hidden" /></label></div></div>
          <label className="block text-sm font-medium">Company Name<input name="name" required value={formData.name} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label>
          <label className="block text-sm font-medium">Company Title<input name="title" value={formData.title} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Location<input name="location" value={formData.location} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label><label className="block text-sm font-medium">Total Employees<input type="number" min="0" name="total_employee" value={formData.total_employee} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label></div>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Contact<input name="contact" value={formData.contact} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label><label className="block text-sm font-medium">Website<input type="url" name="website" value={formData.website} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" /></label></div>
          <label className="block text-sm font-medium">Telegram Contact<input name="contact_telegram" value={formData.contact_telegram ?? ""} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" placeholder="@company or https://t.me/company" /></label>
          <label className="block text-sm font-medium">Company Description<textarea name="description" rows={5} maxLength={5000} value={formData.description ?? ""} onChange={handleChange} className="mt-1 w-full rounded-lg border px-4 py-2" placeholder="Tell job seekers about your company, culture, and mission." /></label>
        </form>
      ) : company ? <div className="space-y-6"><div className="flex items-center gap-5">{(company.logo_url || company.logo_company) && <img src={company.logo_url || company.logo_company || ""} alt={`${company.name} logo`} className="h-24 w-24 rounded-2xl border object-cover" />}<div><h2 className="text-2xl font-bold text-gray-900">{company.name}</h2><p className="mt-1 text-gray-500">{company.title}</p><p className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-medium capitalize text-amber-800">Status: {company.status || "pending"}</p></div></div><p className="whitespace-pre-wrap text-gray-700">{company.description || "No company description provided."}</p><div className="grid gap-4 border-t pt-4 sm:grid-cols-2"><div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3"><MapPin className="h-6 w-6 text-blue-500" /><div><p className="text-xs text-gray-500">Location</p><p>{company.location || "Not provided"}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3"><Users className="h-6 w-6 text-green-500" /><div><p className="text-xs text-gray-500">Employees</p><p>{company.total_employee || "Not provided"}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3"><Mail className="h-6 w-6 text-purple-500" /><div><p className="text-xs text-gray-500">Email</p><p>{company.contact || "Not provided"}</p></div></div>{company.contact_telegram && <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3"><div><p className="text-xs text-gray-500">Telegram</p><a href={/^https?:\/\//i.test(company.contact_telegram) ? company.contact_telegram : `https://t.me/${company.contact_telegram.replace(/^@/, "")}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{company.contact_telegram}</a></div></div>}{company.website && <a href={company.website} target="_blank" rel="noreferrer" className="self-center text-blue-600 hover:underline">{company.website}</a>}</div></div> : <p className="text-gray-600">Create your company profile to share your company details with job seekers.</p>}
    </section>
  );
};
