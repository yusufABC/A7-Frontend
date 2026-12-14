export type WorkOrderStatus =
  | "AWAITING_ASSIGNMENT"
  | "ASSIGNED"
  | "SCHEDULED"
  | "ARRIVED"
  | "AWAITING_ESTIMATE_APPROVAL"
  | "ESTIMATE_APPROVED"
  | "IN_PROGRESS"
  | "WORK_COMPLETED"
  | "COMPLETED"
  | "CLOSED_NO_WORK"
  | "CANCELLED";

export type AssignmentStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED";
export type AppointmentStatus = "SCHEDULED" | "CANCELLED";
export type EstimateStatus =
  | "SENT"
  | "REVISION_REQUESTED"
  | "SUPERSEDED"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED";
export type EstimateItemType = "LABOR" | "MATERIAL";
export type InvoiceStatus = "UNPAID" | "PAID";

export type WorkOrderSortField = "status" | "createdAt" | "updatedAt";
export type AssignmentSortField = "status" | "createdAt" | "updatedAt";
export type SortOrder = "asc" | "desc";

export interface WorkOrderSummary {
  id: string;
  status: WorkOrderStatus;
}

export interface WorkOrderListParams {
  page?: number;
  limit?: number;
  status?: WorkOrderStatus;
  searchTerm?: string;
  sortBy?: WorkOrderSortField;
  sortOrder?: SortOrder;
}

export interface AssignmentListParams {
  page?: number;
  limit?: number;
  status?: AssignmentStatus;
  sortBy?: AssignmentSortField;
  sortOrder?: SortOrder;
}

export interface WorkOrderAttachment {
  url: string;
  publicId: string;
}

export interface WorkOrderCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  imageUrl: string;
}

export interface WorkOrderTechnician {
  id: string;
  professionalTitle: string;
  user: WorkOrderCustomer;
}

export interface WorkOrderAppointment {
  id: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
}

export interface WorkOrderAssignment {
  id: string;
  status: AssignmentStatus;
  rejectionReason: string | null;
  technicianId: string;
  technician: WorkOrderTechnician;
  appointment: WorkOrderAppointment | null;
}

export interface WorkOrderRequestSummary {
  id: string;
  serviceNameSnapshot: string;
  serviceCity: string;
  serviceDistrict: string;
  preferredDateTime: string | null;
  customer: WorkOrderCustomer;
}

export interface WorkOrderListItem extends WorkOrderSummary {
  createdAt: string;
  updatedAt: string;
  serviceRequest: WorkOrderRequestSummary;
  assignment: WorkOrderAssignment | null;
}

export interface WorkOrderService {
  id: string;
  name: string;
  requiredSkill: string;
  basePriceAmount: string;
  estimatedDurationMinutes: number;
}

export interface WorkOrderRequestDetail extends WorkOrderRequestSummary {
  status: string;
  serviceNameSnapshot: string;
  basePriceSnapshot: string;
  description: string;
  serviceAddressLine: string;
  servicePostalCode: string | null;
  attachments: WorkOrderAttachment[] | null;
  customerId: string;
  service: WorkOrderService;
}

export interface EstimateItem {
  id: string;
  name: string;
  quantity: string;
  unitPrice: string;
  type: EstimateItemType;
  customerProvided: boolean;
}

export interface WorkOrderEstimate {
  id: string;
  versionNumber: number;
  status: EstimateStatus;
  totalAmount: string;
  validUntil: string | null;
  createdAt: string;
  items: EstimateItem[];
}

export interface ServiceReportItem {
  id: string;
  name: string;
  quantity: string;
  customerProvided: boolean;
}

export interface WorkOrderServiceReport {
  id: string;
  diagnosis: string;
  workPerformed: string;
  laborHours: string;
  notes: string | null;
  attachments: WorkOrderAttachment[] | null;
  createdAt: string;
  items: ServiceReportItem[];
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  customerProvided: boolean;
}

export interface WorkOrderInvoice {
  id: string;
  status: InvoiceStatus;
  totalAmount: string;
  issuedAt: string;
  paidAt: string | null;
  items: InvoiceItem[];
}

export interface WorkOrderFeedback {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface WorkOrderDetail extends WorkOrderSummary {
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  serviceRequestId: string;
  serviceRequest: WorkOrderRequestDetail;
  assignment: WorkOrderAssignment | null;
  estimates: WorkOrderEstimate[];
  serviceReport: WorkOrderServiceReport | null;
  invoice: WorkOrderInvoice | null;
  feedback: WorkOrderFeedback | null;
}

export interface TechnicianJobAssignment {
  id: string;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
  workOrder: {
    id: string;
    status: WorkOrderStatus;
    serviceRequest: WorkOrderRequestSummary;
  };
  appointment: WorkOrderAppointment | null;
  technician: WorkOrderTechnician;
}

export interface ServiceReportItemPayload {
  name: string;
  quantity: number;
  customerProvided: boolean;
}

export interface ServiceReportPayload {
  diagnosis: string;
  workPerformed: string;
  laborHours: number;
  notes?: string;
  items: ServiceReportItemPayload[];
  attachments: File[];
}
