import type {
  AppointmentStatus,
  AssignmentStatus,
  WorkOrderStatus,
} from "./work-order.type";

/** Mirrors `ServiceRequestStatus` in `prisma/schema/enums.prisma`. */
export type ServiceRequestStatus =
  | "PENDING_REVIEW"
  | "APPROVED"
  | "DECLINED"
  | "COMPLETED"
  | "CLOSED_NO_WORK"
  | "CANCELLED";

export type ServiceRequestSortField =
  | "status"
  | "serviceNameSnapshot"
  | "basePriceSnapshot"
  | "preferredDateTime"
  | "createdAt"
  | "updatedAt";

export type SortOrder = "asc" | "desc";

/** Row shape stored in the `attachments` JSON column. */
export interface ServiceRequestAttachment {
  url: string;
  publicId: string;
}

export interface ServiceRequestListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: ServiceRequestStatus;
  sortBy?: ServiceRequestSortField;
  sortOrder?: SortOrder;
}

/** Mirrors the `ServiceRequest` model in `prisma/schema/requestService.prisma`. */
export interface ServiceRequest {
  id: string;
  status: ServiceRequestStatus;
  serviceNameSnapshot: string;
  /** Prisma Decimal is serialized as a string. */
  basePriceSnapshot: string;
  description: string;
  preferredDateTime: string | null;
  serviceAddressLine: string;
  serviceCity: string;
  serviceDistrict: string;
  servicePostalCode: string | null;
  attachments: ServiceRequestAttachment[] | null;
  attachmentsPublicId: string | null;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customerId: string;
  serviceId: string;
}

export interface ServiceRequestCustomerSummary {
  id: string;
  name: string;
  email: string;
}

export interface ServiceRequestCustomerDetail
  extends ServiceRequestCustomerSummary {
  phone: string | null;
  imageUrl: string;
}

export interface ServiceRequestServiceSummary {
  id: string;
  name: string;
  requiredSkill: string;
}

/** `GET /service-requests` row: customer summary and work-order status only. */
export interface ServiceRequestListItem extends ServiceRequest {
  customer: ServiceRequestCustomerSummary;
  workOrder: { id: string; status: WorkOrderStatus } | null;
}

export interface ServiceRequestTechnicianContact {
  id: string;
  name: string;
  phone: string | null;
  imageUrl: string;
}

export interface ServiceRequestAssignment {
  id: string;
  status: AssignmentStatus;
  rejectionReason: string | null;
  technician: {
    id: string;
    professionalTitle: string;
    user: ServiceRequestTechnicianContact;
  };
  appointment: {
    id: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
  } | null;
}

/** Work order embedded in the request detail response. */
export interface ServiceRequestWorkOrder {
  id: string;
  status: WorkOrderStatus;
  createdAt: string;
  updatedAt: string;
  assignment: ServiceRequestAssignment | null;
}

/** `GET /service-requests/:id` response. */
export interface ServiceRequestDetail extends ServiceRequest {
  customer: ServiceRequestCustomerDetail;
  service: ServiceRequestServiceSummary;
  workOrder: ServiceRequestWorkOrder | null;
}
