export type EstimateStatus =
  | "SENT"
  | "REVISION_REQUESTED"
  | "SUPERSEDED"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED";

export type EstimateItemType = "LABOR" | "MATERIAL";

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

export interface EstimateItemPayload {
  name: string;
  quantity: number;
  unitPrice: number;
  type: EstimateItemType;
  customerProvided: boolean;
}

export interface CreateEstimatePayload {
  validUntil?: string;
  items: EstimateItemPayload[];
}

export interface RequestEstimateRevisionPayload {
  note?: string;
}

export interface EstimateActionResponse {
  id: string;
  versionNumber: number;
  status: EstimateStatus;
  totalAmount: string;
}

export interface EstimateListParams {
  page?: number;
  limit?: number;
  status?: EstimateStatus | "ALL";
}

export interface EstimateListItem extends WorkOrderEstimate {
  workOrderId: string;
  serviceName: string;
}
