import type {
  AssignmentStatus,
  TechnicianJobAssignment,
  WorkOrderAppointment,
  WorkOrderAssignment,
  WorkOrderCustomer,
  WorkOrderStatus,
  WorkOrderTechnician,
} from "./work-order.type";

export interface AssignmentDetail extends TechnicianJobAssignment {
  rejectionReason: string | null;
  workOrder: {
    id: string;
    status: WorkOrderStatus;
    serviceRequest: {
      id: string;
      description: string;
      serviceNameSnapshot: string;
      basePriceSnapshot: string;
      serviceAddressLine: string;
      serviceCity: string;
      serviceDistrict: string;
      servicePostalCode: string | null;
      preferredDateTime: string | null;
      attachments: Array<{ url: string; publicId: string }> | null;
      customer: WorkOrderCustomer;
      service: {
        id: string;
        name: string;
        requiredSkill: string;
      };
    };
  };
  appointment: WorkOrderAppointment | null;
  technician: WorkOrderTechnician & {
    skills: unknown;
  };
}

export interface AssignmentActionResponse {
  id: string;
  status: AssignmentStatus;
  workOrder?: {
    id: string;
    status: WorkOrderStatus;
  };
  appointment?: WorkOrderAppointment | null;
}

export interface WorkOrderAssignmentResponse {
  id: string;
  status: WorkOrderStatus;
  assignment: WorkOrderAssignment;
}

export interface RejectAssignmentPayload {
  rejectionReason: string;
}

export interface AssignTechnicianPayload {
  technicianId: string;
  startTime: string;
  endTime?: string;
}

export interface AvailableTechnician {
  id: string;
  name: string;
  professionalTitle: string;
  skills: unknown;
  serviceAreas: unknown;
  averageRating: number | null;
}
