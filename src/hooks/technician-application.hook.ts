"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveTechnicianApplication,
  createTechnicianApplication,
  getMyTechnicianApplications,
  getTechnicianApplications,
  rejectTechnicianApplication,
  withdrawTechnicianApplication,
} from "@/api/technician-application.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  ApproveTechnicianApplicationPayload,
  CreateTechnicianApplicationPayload,
  RejectTechnicianApplicationPayload,
  TechnicianApplicationListParams,
} from "@/types";

function applicationRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

export function useMyTechnicianApplications() {
  return useQuery({
    queryKey: queryKeys.technicianApplications.me,
    queryFn: getMyTechnicianApplications,
    staleTime: 15_000,
    retry: applicationRetry,
  });
}

export function useTechnicianApplications(
  params: TechnicianApplicationListParams = {},
) {
  return useQuery({
    queryKey: queryKeys.technicianApplications.list(
      params as unknown as Record<string, unknown>,
    ),
    queryFn: () => getTechnicianApplications(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: applicationRetry,
  });
}

export function useTechnicianApplicationActions() {
  const queryClient = useQueryClient();

  const invalidateApplications = () => {
    void queryClient.invalidateQueries({
      queryKey: ["technician-applications"],
    });
  };

  const create = useMutation({
    mutationFn: ({
      payload,
      resume,
      additionalFiles,
    }: {
      payload: CreateTechnicianApplicationPayload;
      resume: File;
      additionalFiles: File[];
    }) => createTechnicianApplication(payload, resume, additionalFiles),
    onSuccess: invalidateApplications,
  });

  const withdraw = useMutation({
    mutationFn: (id: string) => withdrawTechnicianApplication(id),
    onSuccess: invalidateApplications,
  });

  const approve = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ApproveTechnicianApplicationPayload;
    }) => approveTechnicianApplication(id, payload),
    onSuccess: () => {
      invalidateApplications();
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      void queryClient.invalidateQueries({ queryKey: ["technicians"] });
    },
  });

  const reject = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: RejectTechnicianApplicationPayload;
    }) => rejectTechnicianApplication(id, payload),
    onSuccess: invalidateApplications,
  });

  return { create, withdraw, approve, reject };
}
