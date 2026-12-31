import type {
  TechnicianWorkingDays,
  UpdateTechnicianProfilePayload,
} from "@/types";

/** Profile fields shared by the technician's own profile and the admin sheet. */
export interface TechnicianProfileSnapshot {
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  skills: string[] | null;
  serviceAreas: string[] | null;
  workingDays: TechnicianWorkingDays | null;
  preferredHours: string | null;
}

export interface TechnicianProfileFormValues {
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string;
  skills: string[];
  serviceAreas: string[];
  workingDays: TechnicianWorkingDays;
  preferredHours: string;
}

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

export function technicianProfileFormDefaults(
  snapshot: TechnicianProfileSnapshot,
): TechnicianProfileFormValues {
  return {
    professionalTitle: snapshot.professionalTitle,
    yearsOfExperience: snapshot.yearsOfExperience,
    bio: snapshot.bio ?? "",
    skills: Array.isArray(snapshot.skills) ? snapshot.skills : [],
    serviceAreas: Array.isArray(snapshot.serviceAreas)
      ? snapshot.serviceAreas
      : [],
    workingDays: snapshot.workingDays ?? {},
    preferredHours: snapshot.preferredHours ?? "",
  };
}

function normalizeWorkingDays(
  days: TechnicianWorkingDays | null | undefined,
): Record<string, boolean> {
  const normalized: Record<string, boolean> = {};
  for (const key of DAY_KEYS) {
    normalized[key] = days?.[key] === true;
  }
  return normalized;
}

function sameStringList(
  left: string[] | null | undefined,
  right: string[] | null | undefined,
): boolean {
  const a = left ?? [];
  const b = right ?? [];
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

/**
 * Sends only changed fields. The backend update schema does not accept `null`
 * for `preferredHours`, so a cleared value is left out (the forms block it).
 */
export function buildTechnicianProfileUpdate(
  values: TechnicianProfileFormValues,
  current: TechnicianProfileSnapshot,
): UpdateTechnicianProfilePayload {
  const payload: UpdateTechnicianProfilePayload = {};

  const title = values.professionalTitle.trim();
  if (title !== current.professionalTitle) {
    payload.professionalTitle = title;
  }
  if (values.yearsOfExperience !== current.yearsOfExperience) {
    payload.yearsOfExperience = values.yearsOfExperience;
  }
  const bio = values.bio.trim() || null;
  if (bio !== current.bio) {
    payload.bio = bio;
  }
  if (!sameStringList(values.skills, current.skills)) {
    payload.skills = values.skills;
  }
  if (!sameStringList(values.serviceAreas, current.serviceAreas)) {
    payload.serviceAreas = values.serviceAreas;
  }
  if (
    JSON.stringify(normalizeWorkingDays(values.workingDays)) !==
    JSON.stringify(normalizeWorkingDays(current.workingDays))
  ) {
    payload.workingDays = values.workingDays;
  }

  const preferredHours = values.preferredHours.trim();
  if (preferredHours && preferredHours !== (current.preferredHours ?? "")) {
    payload.preferredHours = preferredHours;
  }

  return payload;
}

export function hasTechnicianProfileChanges(
  values: TechnicianProfileFormValues,
  current: TechnicianProfileSnapshot,
): boolean {
  if (Object.keys(buildTechnicianProfileUpdate(values, current)).length > 0) {
    return true;
  }
  // Clearing existing hours must still enable submit so the inline error shows.
  return values.preferredHours.trim() === "" && Boolean(current.preferredHours);
}
