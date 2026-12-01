import api from "./api";

export interface SeekerProfile {
  id: number;
  user_id: number | null;
  fullname: string;
  email: string;
}

export async function getSeekerProfiles(): Promise<SeekerProfile[]> {
  const response = await api.get<SeekerProfile[]>("/seekers");
  return response.data;
}

export async function deleteSeekerProfile(id: number): Promise<void> {
  await api.delete(`/seekers/${id}`);
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`);
}
