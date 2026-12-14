# F10 — Technician Applications

## 1. Goal

A CUSTOMER applies to become a TECHNICIAN with documents; Admin approves (atomic role
change + profile creation) or rejects with a review note.

## 2. Endpoints

| Method | Endpoint | Role | Body |
|---|---|---|---|
| POST | `/technician-applications` | CUSTOMER | multipart: `data` (JSON string), `resume` (1), `additionalFiles[]` (max 5) |
| GET | `/technician-applications/me` | CUSTOMER | — |
| DELETE | `/technician-applications/:id` | CUSTOMER | withdraw while `PENDING` |
| GET | `/technician-applications` | ADMIN | `page, limit, searchTerm, status, sortBy, sortOrder` |
| POST | `/technician-applications/:id/approve` | ADMIN | — |
| POST | `/technician-applications/:id/reject` | ADMIN | `{ reviewNote }` |

`data` fields: `professionalTitle`, `yearsOfExperience`, `bio?`, `skills[]`,
`serviceAreas[]`, `workingDays?` (`{sun..sat: boolean}`), `preferredHours?`
(`"HH:MM-HH:MM"`).

## 3. Routes/pages

| Route | Role |
|---|---|
| `/customer/apply` | CUSTOMER |
| `/admin/applications` | ADMIN |
| `/admin/applications/[id]` (sheet or page) | ADMIN |

## 4. Files

```
src/types/technician-application.type.ts
src/validation/technician-application.validation.ts
src/api/technician-application.api.ts
src/hooks/technician-application.hook.ts
src/components/modules/applications/application-form.tsx
src/components/modules/applications/application-status-card.tsx
src/components/modules/applications/application-table.tsx
src/components/modules/applications/application-review-sheet.tsx
src/components/modules/applications/reject-application-dialog.tsx
src/app/(dashboard)/customer/apply/page.tsx
src/app/(dashboard)/admin/applications/page.tsx
```

## 5. Customer form

- Professional title, years of experience, bio.
- Skills: chip input (Enter/comma adds, X removes), at least 1.
- Service areas: chip input, at least 1.
- Working days: 7 checkboxes (sun..sat).
- Preferred hours: two time inputs rendered as `HH:MM-HH:MM`, validated by regex.
- Resume: required single file; additional files: 0–5; 5 MB each.
- Submit via `FormData`:
  - `formData.append("data", JSON.stringify(payload))`
  - `resume`, `additionalFiles`
- One active `PENDING` application allowed; if one exists, show status and hide the form.
- Withdraw button only while `PENDING`.

## 6. Admin review

- Table: applicant name/email, title, experience, status, submitted date.
- Tabs: Pending / Approved / Rejected.
- Detail sheet: all fields, resume + extras download links, review note history.
- Approve → confirm dialog warning "role becomes TECHNICIAN; user must re-login".
- Reject → `reviewNote` required (1–500).
- After approve/reject invalidate applications, users, technicians.

## 7. Data flow

- `useMyApplications()` → `["technician-applications","me"]`
- `useApplications(params)` → `["technician-applications","list",params]`
- `useCreateApplication`, `useWithdrawApplication`, `useApproveApplication`,
  `useRejectApplication`.

## 8. Validation (Zod)

Mirror backend exactly: title 2–150, experience ≥0 integer, bio ≤2000, skills ≥1,
areas ≥1, workingDays booleans, hours regex `^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$`.

## 9. Edge cases

- Approve/login role mismatch: JWT still says CUSTOMER → show a banner
  "Role updated. Please log out and log in again."
- Resume missing → block submit client-side.
- 409/400 duplicate pending application → show message + refetch.
- File type/size errors before upload.

## 10. Done criteria

- [ ] Customer submits a complete application with resume.
- [ ] Status card shows Pending; withdraw works.
- [ ] Admin approves → applicant becomes TECHNICIAN after re-login and gets a profile.
- [ ] Admin rejects with a required note.
- [ ] Build passes.

## 11. Commit message

`feat(f10): technician applications and admin review`
