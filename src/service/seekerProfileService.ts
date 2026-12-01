import api from "./api";

export interface SeekerProfileData {
  id: number;
  user_id: number;
  fullname: string;
  email: string;
  phone: string | null;
  profile_image_url: string | null;
}

interface SeekerProfileResponse {
  data: SeekerProfileData;
  message?: string;
}

//  Get Api to get the seeker profile data
export async function getMySeekerProfile(): Promise<SeekerProfileData> {
  const response = await api.get<SeekerProfileResponse>("/seeker/profile");
  return response.data.data;
}

//  Update Api to update the seeker profile data
export async function updateMySeekerProfile(
  fields: Pick<SeekerProfileData, "fullname" | "email" | "phone">,
  profileImage: File | null,
): Promise<SeekerProfileData> {
  const formData = new FormData();
  formData.append("fullname", fields.fullname);
  formData.append("email", fields.email);
  formData.append("phone", fields.phone ?? "");
  if (profileImage) {
    formData.append("profile_image", profileImage);
  }
  const response = await api.post<SeekerProfileResponse>("/seeker/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data.data;
}
