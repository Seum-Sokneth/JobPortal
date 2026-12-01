import type { ApplyFormData } from "../pages/seeker/ApplyJobModal";
import type { AxiosResponse } from "axios";
import { getMySeekerProfile } from "./seekerProfileService";
import api from "./api";

interface ApiResponse<T> {
  message?: string;
  data: T;
}

interface Resume {
  id: number;
}

export interface ApplicationResume {
  id: number;
  fullname: string;
  email: string;
  phone: string | null;
  file_path: string;
}

export interface ApplicationSeeker {
  id: number;
  fullname: string;
  email: string;
  phone: string | null;
}

export interface ApplicationJobPost {
  id: number;
  job_name: string;
}

export interface JobApplication {
  id: number;
  seeker_id: number;
  job_post_id: number;
  resume_id: number;
  cover_letter: string | null;
  file_path: string | null;
  status: string;
  applied_at: string | null;
  job_post: ApplicationJobPost | null;
  seeker: ApplicationSeeker | null;
  resume: ApplicationResume | null;
}

/** Fetch applications visible to the signed-in seeker or employer. */
export async function getApplications(): Promise<JobApplication[]> {
  const response = await api.get<JobApplication[]>("/applications");
  return response.data;
}

/** Delete an application from the signed-in employer's job post. */
export async function deleteApplication(applicationId: number): Promise<void> {
  await api.delete(`/applications/${applicationId}`);
}

/** Download a resume through the access-controlled application endpoint. */
export async function downloadApplicationResume(
  applicationId: number,
): Promise<Blob> {
  try {
    const response = await api.get<Blob>(
      `/applications/${applicationId}/resume`,
      {
        responseType: "blob",
      },
    );
    return response.data;
  } catch (error) {
    const responseData = (
      error as { response?: { data?: unknown; status?: number } }
    ).response?.data;
    if (responseData instanceof Blob) {
      let message: string | undefined;
      try {
        const payload = JSON.parse(await responseData.text()) as {
          message?: string;
        };
        message = payload.message;
      } catch {
        // Keep the HTTP status fallback for non-JSON error responses.
      }
      if (message) throw new Error(message);
    }
    const status = (error as { response?: { status?: number } }).response
      ?.status;
    throw new Error(
      status
        ? `CV download failed (HTTP ${status}).`
        : "CV download failed. Check your connection and try again.",
    );
  }
}

/** Upload the applicant's resume, then submit the application that references it. */
export async function submitJobApplication(
  userId: number,
  jobPostId: number | string,
  form: ApplyFormData,
): Promise<JobApplication> {
  if (!form.resume) {
    throw new Error("Please upload your resume before applying.");
  }

  const seeker = await getMySeekerProfile();

  if (seeker.user_id !== userId) {
    throw new Error(
      "Your seeker profile could not be found. Please complete your profile and try again.",
    );
  }

  const resumeData = new FormData();
  resumeData.append("seeker_id", String(seeker.id));
  resumeData.append("fullname", form.fullName.trim());
  resumeData.append("email", form.email.trim());
  resumeData.append("phone", form.phone.trim());
  resumeData.append("file_path", form.resume);

  let resumeResponse: AxiosResponse<ApiResponse<Resume>>;
  try {
    resumeResponse = await api.post<ApiResponse<Resume>>("/resume", resumeData);
  } catch (error) {
    const responseData = (
      error as {
        response?: {
          data?: { errors?: Record<string, string[]>; message?: string };
        };
      }
    ).response?.data;
    const validationMessage = responseData?.errors
      ? Object.values(responseData.errors).flat()[0]
      : undefined;

    throw new Error(
      validationMessage ??
        responseData?.message ??
        "Resume upload failed. Please check the PDF and try again.",
    );
  }

  const applicationResponse = await api.post<ApiResponse<JobApplication>>(
    "/applications",
    {
      seeker_id: seeker.id,
      job_post_id: Number(jobPostId),
      resume_id: resumeResponse.data.data.id,
      cover_letter: form.coverLetter.trim() || null,
      applied_at: new Date().toISOString(),
    },
  );

  return applicationResponse.data.data;
}
