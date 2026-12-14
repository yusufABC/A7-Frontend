import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AppointmentActionResponse,
  RescheduleAppointmentPayload,
} from "@/types";

export async function rescheduleAppointment(
  id: string,
  payload: RescheduleAppointmentPayload,
): Promise<AppointmentActionResponse> {
  const response = await apiClient<ApiResponse<AppointmentActionResponse>>(
    `/appointments/${id}`,
    { method: "PATCH", body: payload },
  );
  return response.data;
}

export async function cancelAppointment(
  id: string,
): Promise<AppointmentActionResponse> {
  const response = await apiClient<ApiResponse<AppointmentActionResponse>>(
    `/appointments/${id}`,
    { method: "DELETE" },
  );
  return response.data;
}
