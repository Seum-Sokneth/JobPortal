import api from "./api";
import type { Company } from "../types/company";

interface CompanyResponse {
  data: Company;
  message?: string;
}

export async function getCompanies(): Promise<Company[]> {
  const response = await api.get<Company[] | { data: Company[] }>("/companies");
  return Array.isArray(response.data) ? response.data : response.data.data;
}

export async function getCompany(id: number | string): Promise<Company> {
  const response = await api.get<CompanyResponse>(`/companies/${id}`);
  return response.data.data;
}

export async function deleteCompany(id: number): Promise<void> {
  await api.delete(`/companies/${id}`);
}

export async function createCompany(
  values: Omit<Company, "id" | "logo_company" | "logo_url" | "created_at" | "updated_at">,
  logo?: File | null,
): Promise<Company> {
  const body = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) body.append(key, String(value));
  });
  if (logo) body.append("logo_company", logo);
  const response = await api.post<CompanyResponse>("/companies", body, {
    // The shared API client defaults to JSON; uploads must be sent as multipart.
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}

export async function updateCompany(
  id: number,
  values: Partial<Omit<Company, "id" | "logo_company" | "created_at" | "updated_at">>,
  logo?: File | null,
): Promise<Company> {
  const body = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) body.append(key, String(value));
  });
  if (logo) body.append("logo_company", logo);
  // Laravel parses file uploads on POST; method spoofing retains the PUT route.
  body.append("_method", "PUT");
  const response = await api.post<CompanyResponse>(`/companies/${id}`, body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}
