import api from "./api";
import type { Setting } from "../types/setting";

export type SiteSetting = Setting;

export type SiteSettingValues = Omit<SiteSetting, "id" | "logo" | "logo_url">;

export async function getSiteSetting(): Promise<SiteSetting | null> {
  const response = await api.get<SiteSetting | null>("/settings");
  return response.data;
}

function createSettingFormData(values: SiteSettingValues, logo?: File | null): FormData {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    formData.append(key, value ?? "");
  });
  if (logo) formData.append("logo", logo);
  return formData;
}

export async function createSiteSetting(
  values: SiteSettingValues,
  logo?: File | null,
): Promise<SiteSetting> {
  const response = await api.post<SiteSetting>("/settings", createSettingFormData(values, logo), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function updateSiteSetting(
  values: SiteSettingValues,
  logo?: File | null,
): Promise<SiteSetting> {
  const formData = createSettingFormData(values, logo);
  formData.append("_method", "PUT");
  const response = await api.post<SiteSetting>("/settings", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
