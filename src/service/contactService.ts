import api from "./api";
import type { ContactResponse, CreateContactMessage } from "../types/contact";

export async function createContactMessage(
  message: CreateContactMessage,
): Promise<ContactResponse> {
  const response = await api.post<ContactResponse>("/contact", message);
  return response.data;
}
