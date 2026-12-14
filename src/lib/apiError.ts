import type { ApiErrorBody } from "@/types";

type FetchLikeError = {
  name?: string;
  status?: number;
  statusCode?: number;
  data?: unknown;
  message?: string;
};

function isFetchLikeError(error: unknown): error is FetchLikeError {
  return typeof error === "object" && error !== null;
}

function readErrorBody(error: unknown): ApiErrorBody | undefined {
  if (!isFetchLikeError(error)) return undefined;

  const data = error.data;
  if (typeof data !== "object" || data === null) return undefined;

  const body = data as Partial<ApiErrorBody>;
  if (typeof body.message !== "string") return undefined;

  return body as ApiErrorBody;
}

/** HTTP status of a failed request, if the server answered at all. */
export function getApiStatusCode(error: unknown): number | undefined {
  if (!isFetchLikeError(error)) return undefined;

  return error.statusCode ?? error.status;
}

/** True when the request never reached the server (offline, refused, DNS). */
function isNetworkFailure(error: unknown): boolean {
  if (!isFetchLikeError(error)) return false;
  if (getApiStatusCode(error) !== undefined) return false;
  if (error.name === "TimeoutError") return true;

  const message = error.message ?? "";
  return /failed to fetch|fetch failed|no response|networkerror|econnrefused/i.test(
    message,
  );
}

/**
 * Human-readable message for a failed request. Prefers the server envelope
 * message, then explains the failure in terms the user can act on.
 */
export function getApiErrorMessage(error: unknown): string {
  const body = readErrorBody(error);
  if (body?.message) return body.message;

  if (isNetworkFailure(error)) {
    return "Can't reach the API. Check that the backend is running, then retry.";
  }

  const status = getApiStatusCode(error);
  if (status !== undefined) {
    if (status >= 500) {
      return "The server couldn't complete that request. Try again in a moment.";
    }
    return "The request was rejected. Check the details and try again.";
  }

  return "Something went wrong. Try again.";
}
