# F00 — Foundation + Backend Auth Fix

## 1. Goal

A runnable Next.js skeleton with the reference's tooling, a typed API client, providers,
and reliable cookie auth. No feature pages yet.

## 2. Backend changes (auth only, approved)

Files in `D:\Level 2\Assignment 6\A6 project`:

### 2.1 New `src/app/utils/authCookies.ts`

```ts
import { CookieOptions, Response } from "express";
import config from "../config";

const isProd = config.node_env === "production";

export const accessTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 1000 * 60 * 60 * 24,
};

export const refreshTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 1000 * 60 * 60 * 24 * 7,
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie("accessToken", { httpOnly: true, secure: isProd, sameSite: isProd ? "none" : "lax" });
  res.clearCookie("refreshToken", { httpOnly: true, secure: isProd, sameSite: isProd ? "none" : "lax" });
};
```

### 2.2 Update `src/app/module/auth/auth.controller.ts`

- Replace all 5 inline `res.cookie(...)` blocks (verify-email, login, google, refresh) with the helpers.
- Add:

```ts
const logoutUser = catchAsync(async (_req: Request, res: Response) => {
  clearAuthCookies(res);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Logged out successfully",
    data: null,
  });
});
```

- Export `logoutUser`.

### 2.3 Update `src/app/module/auth/auth.route.ts`

- Add `router.post("/logout", AuthController.logoutUser);` (public on purpose).

### 2.4 Verify

- `.env` `FRONTEND_URL=http://localhost:3000` matches the frontend dev origin.
- CORS is `origin: config.frontend_url, credentials: true` (already correct).

## 3. Frontend scaffold

Create `D:\Level 2\Assignment 6\fsms-frontend`.

### 3.1 Tooling

Copy/adapt from the reference:

- `tsconfig.json` (alias `@/*` → `./src/*`)
- `next.config.ts`
- `postcss.config.mjs`
- `biome.json`
- `components.json` (style `base-nova`, aliases)
- `src/app/globals.css` — **our own** Tailwind v4 token layer (see §3.5)
- `.gitignore`

`package.json`:

- Same dependency versions as the reference.
- Remove bun-only fields (`packageManager`, `ignoreScripts`, `trustedDependencies`) if using npm.
- Scripts: `dev`, `build`, `start`, `lint` (`biome check`), `format`.

Check `node -v` first (Next 16 needs a current Node 20+).

### 3.2 Files to create

| File | Purpose |
|---|---|
| `src/lib/apiClient.ts` | `ofetch.create({ baseURL, credentials: "include" })` |
| `src/lib/apiError.ts` | `getApiErrorMessage(error)` → server `message` fallback |
| `src/lib/format.ts` | money (BDT), date/time formatters |
| `src/types/api.type.ts` | `ApiResponse<T>`, `ApiMeta` |
| `src/types/user.type.ts` | `Role`, `UserStatus`, `User` |
| `src/types/index.ts` | re-exports |
| `src/providers/query.provider.tsx` | `QueryClientProvider` |
| `src/providers/index.tsx` | Query + Google + Tooltip |
| `src/providers/google-auth.provider.tsx` | reads `NEXT_PUBLIC_GOOGLE_CLIENT_ID` |
| `src/app/layout.tsx` | fonts, metadata, Providers, Toaster |
| `src/app/page.tsx` | temporary smoke-test page |
| `src/components/ui/*` | generated fresh with the shadcn CLI (`base-nova`), themed to our tokens |

Do **not** copy `ui` components or `globals.css` from `PH-Healthcare-Nextjs`.
Generate primitives with `npx shadcn@latest add ...` and restyle them to our tokens.
If the CLI fails for a component, build it by hand with Base UI + Tailwind.

### 3.3 `.env.local`

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<same client id as backend GOOGLE_CLIENT_ID>
```

### 3.4 Optional but recommended

`skills/SKILL.md` — short frontend conventions file (150–300 lines), generated from
`00-overview.md`: stack, folder rules, API contract, data flow, auth rules, forms, UI,
uploads, status actions, Do/Don't, Definition of Done.

### 3.5 Design foundation (skills-driven, mandatory)

**Chosen direction: A — Dispatch Desk.** Light + dark tokens defined; ship light first.
No brand color. Full spec: `design-system/fsms/MASTER.md`.

Before writing any page UI:

1. Load `frontend-design` and `ui-ux-pro-max`.
2. Read `design-system/fsms/MASTER.md` — it is the approved direction; do not re-decide.
3. Write `design-system/fsms/MASTER.md`:
   - color tokens (primitive → semantic → component), light + dark
   - typography scale, font families, weights
   - spacing, radius, shadow, motion tokens
   - layout rules: max width, dashboard grid, table density
   - component specs: button, input, select, card, badge, table, sidebar, dialog, sheet
   - accessibility rules: contrast, focus rings, touch targets, reduced motion
4. Implement the tokens in `src/app/globals.css` with Tailwind v4 `@theme`.
5. Generate primitives with the shadcn CLI and adapt them to the tokens.
6. Add `design-system/fsms/pages/<page>.md` only when a page deviates from MASTER.

**Do not copy any visual element from `PH-Healthcare-Nextjs`.** If a design decision
is ambiguous, ask the user before building.

## 4. Done criteria

- [ ] Backend starts and `POST /auth/logout` returns success and clears cookies.
- [ ] Frontend dev server runs on `http://localhost:3000`.
- [ ] `design-system/fsms/MASTER.md` exists with the chosen direction.
- [ ] UI primitives use tokens only — no raw hex values in components.
- [ ] Smoke test: `GET /services` returns the success envelope through `apiClient`.
- [ ] `GET /auth/me` returns 401 envelope when logged out, 200 after login (verified in F01).
- [ ] Typecheck/build passes.

## 5. Test steps

1. Start backend (`npm run dev` in `A6 project`).
2. Start frontend (`npm run dev` in `fsms-frontend`).
3. Open the temporary home page; confirm services render or the 401 message is parsed correctly.
4. Browser devtools → Network → confirm request origin `http://localhost:5000`.

## 6. Commit message

`chore(f00): scaffold frontend and fix auth cookies/logout`
