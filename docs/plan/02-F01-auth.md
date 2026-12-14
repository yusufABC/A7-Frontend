# F01 — Auth + Google Login

## 1. Goal

Credential auth (register → OTP → login → logout) plus Google login, with role-based
redirects and server-error handling.

## 2. Endpoints

| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `{ name, email, password, phone }` | Sends OTP; data cached in Redis |
| POST | `/auth/verify-email` | `{ email, otp }` | Creates user, sets cookies, returns tokens + user |
| POST | `/auth/login` | `{ email, password }` | Sets cookies, returns tokens only |
| POST | `/auth/logout` | — | Added in F00; clears cookies |
| POST | `/auth/forgot-password` | `{ email }` | Sends OTP |
| POST | `/auth/reset-password` | `{ email, newPassword, otp }` | Resets password |
| GET | `/auth/me` | — | User + `technician` profile |
| POST | `/auth/google` | `{ idToken }` | CUSTOMER only; sets cookies |

## 3. Routes/pages

| Route | Page |
|---|---|
| `/login` | email/password + Google button |
| `/register` | name, email, phone, password, confirm |
| `/verify-email?email=...` | 6-digit OTP |
| `/forgot-password` | email |
| `/reset-password?email=...` | OTP + new password |

**Design:** use tokens from `design-system/fsms/MASTER.md`. Design the auth layout from
scratch with the two skills — do not copy the reference login/register pages.

## 4. Files

```
src/types/auth.type.ts
src/validation/auth.validation.ts
src/api/auth.api.ts
src/hooks/auth.hook.ts
src/components/form/login-form.tsx
src/components/form/register-form.tsx
src/components/form/verify-email-form.tsx
src/components/form/forgot-password-form.tsx
src/components/form/reset-password-form.tsx
src/components/modules/google-login/google-login.tsx
src/app/(public)/(auth)/login/page.tsx
src/app/(public)/(auth)/register/page.tsx
src/app/(public)/(auth)/verify-email/page.tsx
src/app/(public)/(auth)/forgot-password/page.tsx
src/app/(public)/(auth)/reset-password/page.tsx
```

## 5. Data flow

- `useLogin`, `useRegister`, `useVerifyEmail`, `useLogout`, `useGetMe`,
  `useForgotPassword`, `useResetPassword`, `useGoogleLogin`.
- `useGetMe`: `queryKey: ["auth", "me"]`, `retry: false`.
- Login success → `queryClient.invalidateQueries(["auth","me"])` → redirect.
- Logout success → `queryClient.removeQueries(["auth","me"])` + `router.replace("/login")`.

## 6. Redirect map

| Role | Destination |
|---|---|
| CUSTOMER | `/customer` |
| TECHNICIAN | `/technician` |
| MANAGER | `/manager` |
| ADMIN | `/admin` |

Helper: `getRoleHome(role)` in `src/lib/role-home.ts`.

## 7. Validation (Zod)

- name: 2–100
- email: valid email
- phone: `^\+?[0-9\s-]{6,20}$`
- password: min 8, at least one letter + one number
- confirm password: must match
- otp: exactly 6 digits
- new password: same as password rules

Backend has no auth Zod middleware; mirror the documented rules anyway.

## 8. Google login

- `GoogleAuthProvider` uses `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (same value as backend `GOOGLE_CLIENT_ID`).
- Google Cloud Console → OAuth client → authorized JavaScript origin `http://localhost:3000`.
- On success, send `credential` as `{ idToken }` to `POST /auth/google`.
- Note: backend only creates/finds `CUSTOMER`; staff accounts must use email/password.
- If `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is missing, render the button disabled with a hint
  instead of crashing.

## 9. UX rules

- Password visibility toggle.
- Submit button shows spinner and disables during mutation.
- Server `message` shown as toast (e.g. "Otp doesn't match", "This Email is verified").
- Register success → toast → `/verify-email?email=...`.
- Verify success → cookies set → role redirect.
- Login page redirects already-authenticated users to their role home.
- OTP input: `input-otp` component (6 slots, paste support).
- "Resend OTP": call `/auth/register` again with the cached payload kept in
  `sessionStorage` (`pendingRegistration`); clear it after verification.
  If sessionStorage is empty, show "go back and register again".

## 10. Done criteria

- [ ] Register with a real email sends OTP and verification creates the account.
- [ ] Wrong OTP shows the backend message inline/toast.
- [ ] All 4 seed accounts log in and land on their own dashboard (placeholders from F02).
- [ ] Logout clears cookies; `/customer` redirects to `/login` afterwards.
- [ ] Google login creates/logs in a CUSTOMER account.
- [ ] Forgot → reset password works with OTP.
- [ ] Build passes.

## 11. Test steps

1. Login with each seed role (credentials from backend `.env`; do not commit them).
2. Logout, refresh, confirm redirect to `/login`.
3. Register with a test email → OTP → verify → `/customer`.
4. Enter wrong OTP → expect 400 message.
5. Google login in a fresh incognito window → `/customer`.

## 12. Commit message

`feat(f01): auth pages and google login`
