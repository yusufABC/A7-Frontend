import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AuthTokens,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  GoogleLoginResult,
  LoginPayload,
  MeUser,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  VerifyEmailResult,
} from "@/types";

/** `GET /auth/me` — reads the httpOnly access-token cookie. */
export async function getMe(): Promise<MeUser> {
  const response = await apiClient<ApiResponse<MeUser>>("/auth/me", {
    method: "GET",
  });

  return response.data;
}

/** `POST /auth/register` — stores the pending account and emails an OTP. */
export async function register(payload: RegisterPayload): Promise<string> {
  const response = await apiClient<ApiResponse<null>>("/auth/register", {
    method: "POST",
    body: payload,
  });

  return response.message;
}

/** `POST /auth/verify-email` — creates the account and sets the cookies. */
export async function verifyEmail(
  payload: VerifyEmailPayload,
): Promise<VerifyEmailResult> {
  const response = await apiClient<ApiResponse<VerifyEmailResult>>(
    "/auth/verify-email",
    { method: "POST", body: payload },
  );

  return response.data;
}

/** `POST /auth/login` — sets cookies; the user is read from `/auth/me`. */
export async function login(payload: LoginPayload): Promise<AuthTokens> {
  const response = await apiClient<ApiResponse<AuthTokens>>("/auth/login", {
    method: "POST",
    body: payload,
  });

  return response.data;
}

/** `POST /auth/logout` — clears both auth cookies. */
export async function logout(): Promise<string> {
  const response = await apiClient<ApiResponse<null>>("/auth/logout", {
    method: "POST",
  });

  return response.message;
}

/** `POST /auth/forgot-password` — emails a reset OTP. */
export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<string> {
  const response = await apiClient<ApiResponse<null>>("/auth/forgot-password", {
    method: "POST",
    body: payload,
  });

  return response.message;
}

/** `POST /auth/reset-password` — replaces the password after OTP check. */
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<string> {
  const response = await apiClient<ApiResponse<null>>("/auth/reset-password", {
    method: "POST",
    body: payload,
  });

  return response.message;
}

/** `POST /auth/google` — CUSTOMER accounts only; sets the cookies. */
export async function googleLogin(
  payload: GoogleLoginPayload,
): Promise<GoogleLoginResult> {
  const response = await apiClient<ApiResponse<GoogleLoginResult>>(
    "/auth/google",
    { method: "POST", body: payload },
  );

  return response.data;
}
