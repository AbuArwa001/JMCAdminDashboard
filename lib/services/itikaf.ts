import api from "@/lib/api";

export interface ItikafRegistration {
  id: number;
  registration_code: string;
  season_label: string;
  user_id?: string | null;
  full_name: string;
  id_number: string;
  phone_number: string;
  next_of_kin_name: string;
  next_of_kin_phone: string;
  residential_area: string;
  medical_condition: string;
  passport_photo_url: string;
  id_document_url: string;
  status: "Pending" | "Approved" | "Rejected" | "Checked-In" | string;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export async function getItikafRegistrations(params?: { status?: string; search?: string }): Promise<ItikafRegistration[]> {
  const res = await api.get("/api/v1/itikaf/registrations/", { params });
  return Array.isArray(res.data) ? res.data : (res.data?.results || []);
}

export async function updateItikafRegistration(id: number, payload: { status?: string; admin_notes?: string }): Promise<ItikafRegistration> {
  const res = await api.patch(`/api/v1/itikaf/registrations/${id}/`, payload);
  return res.data;
}

export async function deleteItikafRegistration(id: number): Promise<void> {
  await api.delete(`/api/v1/itikaf/registrations/${id}/`);
}
