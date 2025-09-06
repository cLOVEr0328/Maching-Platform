import axios from "axios";
import { RootState } from "../store/store";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

export interface CreateBuyRequestPayload {
  serviceId: string;
  formData: FormData;
}

export async function createBuyRequest(
  serviceId: string,
  formData: FormData,
  token?: string | null
) {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return axios.post(
    `${API_BASE_URL}/api/services/${serviceId}/requests`,
    formData,
    {
      headers,
    }
  );
}

export async function getMyBuyRequests(token?: string | null) {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return axios.get(`${API_BASE_URL}/api/services/requests/mine`, { headers });
}
