export interface RescheduleAppointmentPayload {
  startTime: string;
  endTime: string;
}

export interface AppointmentActionResponse {
  id: string;
  startTime: string;
  endTime: string;
  status: "SCHEDULED" | "CANCELLED";
}
