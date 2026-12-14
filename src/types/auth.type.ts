import type { User } from "./user.type";

/** Token pair returned by every endpoint that creates a session. */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface VerifyEmailResult extends AuthTokens {
  user: User;
}

export interface GoogleLoginPayload {
  idToken: string;
}

export interface GoogleLoginResult extends AuthTokens {
  user: User;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  newPassword: string;
  otp: string;
}
