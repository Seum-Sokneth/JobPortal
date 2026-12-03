import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Image, Save } from "lucide-react";
import {
  createSiteSetting,
  getSiteSetting,
  updateSiteSetting,
  type SiteSetting,
  type SiteSettingValues,
} from "../service/settingService";

const emptyValues: SiteSettingValues = {
  title: "",
  website: "",
  telegram: "",
  facebook: "",
  github: "",
  linkedin: "",
  tiktok: "",
};

const linkFields: { name: keyof Omit<SiteSettingValues, "title">; label: string; placeholder: string }[] = [
  { name: "website", label: "Website", placeholder: "https://example.com" },
  { name: "telegram", label: "Telegram", placeholder: "@yourchannel or https://t.me/yourchannel" },
  { name: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { name: "github", label: "GitHub", placeholder: "https://github.com/youraccount" },
  { name: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourpage" },
  { name: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@youraccount" },
];

export default function Setting() {
  const [setting, setSetting] = useState<SiteSetting | null>(null);
  const [values, setValues] = useState<SiteSettingValues>(emptyValues);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getSiteSetting()
      .then((result) => {
        if (!active || !result) return;
        setSetting(result);
        setValues({
          title: result.title ?? "",
          website: result.website ?? "",
          telegram: result.telegram ?? "",
          facebook: result.facebook ?? "",
          github: result.github ?? "",
          linkedin: result.linkedin ?? "",
          tiktok: result.tiktok ?? "",
        });
        setLogoPreview(result.logo_url);
      })
      .catch(() => {
        if (active) setError("Could not load site settings. Please refresh and try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleValueChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const savedSetting = setting
        ? await updateSiteSetting(values, logoFile)
        : await createSiteSetting(values, logoFile);
      setSetting(savedSetting);
      setLogoFile(null);
      setLogoPreview(savedSetting.logo_url);
      window.dispatchEvent(new Event("site-settings-updated"));
      setSuccess("Settings saved successfully.");
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError)) {
        const validationErrors = requestError.response?.data?.errors as Record<string, string[]> | undefined;
        const messages = validationErrors ? Object.values(validationErrors).flat() : [];
        setError(messages.length
          ? messages.join(" ")
          : requestError.response?.data?.message || "Could not save settings. Please try again.");
      } else {
        setError("Could not save settings. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading settings...</p>;
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Site Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Manage the site title, logo, website, and social contact links.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{success}</p>}

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Site title
            <input name="title" value={values.title ?? ""} onChange={handleValueChange} maxLength={255} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="JobPortal" />
          </label>

          <div className="sm:col-span-2">
            <span className="block text-sm font-medium text-slate-700">Site logo</span>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              {logoPreview ? (
                <img src={logoPreview} alt="Site logo preview" className="h-16 w-16 rounded-xl border border-slate-200 bg-white object-contain p-1" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-300 text-slate-400"><Image className="h-6 w-6" /></div>
              )}
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Choose image
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoChange} className="sr-only" />
              </label>
              <span className="text-xs text-slate-500">PNG, JPG, or WebP; up to 2 MB.</span>
            </div>
          </div>

          {linkFields.map((field) => (
            <label key={field.name} className="block text-sm font-medium text-slate-700">
              {field.label}
              <input type={field.name === "website" ? "url" : "text"} name={field.name} value={values[field.name] ?? ""} onChange={handleValueChange} maxLength={255} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder={field.placeholder} />
            </label>
          ))}
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-5">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : setting ? "Update Settings" : "Create Settings"}
          </button>
        </div>
      </form>
    </main>
  );
}
