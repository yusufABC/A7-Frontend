"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminUpdateTechnician,
  updateMyTechnicianProfile,
} from "@/api/technician.api";
import type {
  AdminUpdateTechnicianPayload,
  UpdateTechnicianProfilePayload,
} from "@/types";

export function useTechnicianActions() {
  const queryClient = useQueryClient();

  const invalidateProfileData = () => {
    void queryClient.invalidateQueries({ queryKey: ["technicians"] });
    void queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };

  const updateProfile = useMutation({
    mutationFn: (payload: UpdateTechnicianProfilePayload) =>
      updateMyTechnicianProfile(payload),
    onSuccess: invalidateProfileData,
  });

  const adminUpdate = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdminUpdateTechnicianPayload;
    }) => adminUpdateTechnician(id, payload),
    onSuccess: invalidateProfileData,
  });

  return { updateProfile, adminUpdate };
}
