import type { RegisterPayload } from "@/types";

const STORAGE_KEY = "pendingRegistration";

/**
 * The backend keeps the pending account in Redis for 5 minutes. We keep the
 * same payload in sessionStorage so "Send code again" can re-post it. It is
 * cleared as soon as verification succeeds and never leaves this browser tab.
 */
export function savePendingRegistration(payload: RegisterPayload): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). Resend is
    // then unavailable and the form asks the user to register again.
  }
}

export function readPendingRegistration(): RegisterPayload | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;

    const value = parsed as Partial<RegisterPayload>;
    if (
      typeof value.name !== "string" ||
      typeof value.email !== "string" ||
      typeof value.phone !== "string" ||
      typeof value.password !== "string"
    ) {
      return null;
    }

    return {
      name: value.name,
      email: value.email,
      phone: value.phone,
      password: value.password,
    };
  } catch {
    return null;
  }
}

export function clearPendingRegistration(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}
