# DEL5 Final Demo Work Plan
**Demo Date:** May 21, 2026
**Goal:** All 16 UCs implemented and demonstrated

---

## Summary Table

| Person  | Tasks                                              | UC Coverage         |
|---------|----------------------------------------------------|---------------------|
| Ufuk    | UC10 end-to-end, MR reviews                        | UC10                |
| Tameem  | UC09 fix, UC13/14 backend finish + frontend wire   | UC09, UC13, UC14    |
| Joshua  | Admin user CRUD backend + frontend wire            | UC11 (admin scope)  |
| Taha    | Email notification audit, UC16 backend + frontend  | UC12, UC16          |
| Maula   | Frontend cleanup, dead code removal, bug fixes     | UC13, UC14, general |

---

## Ufuk

### [UC10] BİLSİS Excel Import and Admin Configuration — End to End

**Backend:**
- Create `semester/` package: `Semester` entity (course type BBM325/BBM425, academic year, accepted date range)
- `POST /api/v1/coordinator/semester/import` — Excel/CSV upload endpoint; parse student number, name, surname, advisor columns
- Update matched `Student` records: set `isEligible = true`, update `academicYear` from parsed data
- New student registrations should default `isEligible = false` once this is live; `DataSeeder` explicitly keeps seeded students at `true`
- Coordinator analytics endpoints: internship counts by status, by course type, student eligibility summary

**Frontend:**
- Wire coordinator Excel upload page to `POST /api/v1/coordinator/semester/import`
- Wire coordinator analytics/statistics views to real endpoints (replace mock data)

**Acceptance criteria:**
- Coordinator can create a semester, upload a BİLSİS Excel, and matched students become eligible
- Coordinator dashboard statistics reflect real DB state

---

## Tameem

### [UC09] Verify Internship Status Tracking End-to-End

**Backend:**
- Walk through the full status lifecycle: PENDING → APPROVED → AWAITING_SUPERVISOR → ACTIVE → REPORT_SUBMITTED → EVALUATION_SUBMITTED → AWAITING_ADVISOR → FINALIZED
- Fix any transitions that are missing or not reflected in `GET /registrations/my`
- Confirm `coordinatorFeedback`, `supervisorFeedback`, `advisorFeedback` are returned at the right stages

**Frontend:**
- Verify student "My Internships" page displays correct status label and feedback at every stage
- Fix any status label mismatches between backend enum values and UI display strings

**Acceptance criteria:**
- A full walkthrough from application to finalization shows consistent, accurate status at every step on both backend and frontend

---

### [UC13] Forgot Password — Finish Backend + Wire Frontend

**Backend:**
- `POST /api/v1/auth/forgot-password` — accepts email, generates a short-lived reset token, sends email via Mailpit
- `POST /api/v1/auth/reset-password` — accepts token + new password, validates token expiry, updates password
- Both endpoints are public (no JWT required)

**Frontend:**
- Wire `/(auth)/forgot-password` page to `POST /auth/forgot-password`
- Wire `/(auth)/reset-password` page to `POST /auth/reset-password`
- Remove mock behavior / hardcoded success states

**Acceptance criteria:**
- User submits email → receives reset link in Mailpit → clicks link → sets new password → can log in

---

### [UC14] View and Edit Profile — Finish Backend + Wire Frontend

**Backend:**
- `GET /api/v1/users/me` — returns current user's profile data (name, email, student number if student, academic year, role)
- `PUT /api/v1/users/me` — allows updating editable fields (name fields; password change goes through UC01 endpoint)

**Frontend:**
- Wire `features/settings/profile/profile-form.tsx` to `GET /users/me` and `PUT /users/me`
- Remove hardcoded mock data

**Acceptance criteria:**
- Profile page loads real user data on mount
- User can update their name and see the change reflected immediately

---

## Joshua

### [UC11 — Admin Scope] Admin User Management — Backend + Frontend

**Backend:**
- `GET /api/v1/admin/users` — list all users with role filter support
- `POST /api/v1/admin/users` — create a new user (any role); set `mustChangePassword = true`
- `PUT /api/v1/admin/users/{id}` — update user fields (name, email, role, academicYear, isEligible)
- `DELETE /api/v1/admin/users/{id}` — delete a user (guard: cannot delete self)
- `GET /api/v1/admin/config` — fetch current rule engine config (min internship duration, gap rules, deadlines)
- `PUT /api/v1/admin/config` — update rule engine config; min duration enforced on new applications
- All endpoints require ADMIN role

**Frontend:**
- Wire `features/admin/` user management table to real endpoints
- Add create/edit user form (modal or separate page)
- Add delete with confirmation dialog
- Role filter/search on the user list

**Acceptance criteria:**
- Admin can create, edit, and delete any user from the UI
- Role changes take effect immediately on next login of the affected user
- Admin cannot delete their own account

---

## Taha

### Email Notification Audit

**Task:**
- Walk through every UC that is supposed to send an email and verify the email is actually sent via Mailpit at the correct trigger point
- Reference points: UC02 (application submitted), UC03 (approved/rejected/revision), UC04 (supervisor confirmation link), UC05 (report submitted), UC06 (evaluation submitted), UC07 (finalized), UC08 (advisor approved/rejected)
- Document which ones are missing or broken; fix them or open a separate issue per gap

**Acceptance criteria:**
- All expected notification emails fire at the correct lifecycle event
- Emails use the shared `EmailService` branding (no plain-text SimpleMailMessage calls)

---

### [UC12] FAQ and Announcements — Backend + Frontend Wire

**Backend:**
- `faq/` package: `FaqEntry` entity (question, answer, order, createdAt), `Announcement` entity (title, body, publishedAt, expiresAt)
- `GET /api/v1/faq` — public, returns all FAQ entries ordered
- `POST /api/v1/faq` — COORDINATOR/ADMIN only
- `PUT /api/v1/faq/{id}`, `DELETE /api/v1/faq/{id}` — COORDINATOR/ADMIN only
- `GET /api/v1/announcements` — public
- `POST /api/v1/announcements`, `PUT`, `DELETE` — COORDINATOR/ADMIN only

**Frontend:**
- Wire `features/faq/faq-panel.tsx` to `GET /api/v1/faq` and `GET /api/v1/announcements`
- Add coordinator/admin FAQ management UI (create/edit/delete entries)

**Acceptance criteria:**
- Student FAQ page shows real data from DB
- Coordinator can add/edit/delete FAQ entries and announcements from the UI

---

### [UC16] Supervisor Feedback Survey — Backend + Frontend Wire

**Backend:**
- `survey/` package: `SurveyResponse` entity — stores structured fields (rating fields, comments, internship reference, respondent type: STUDENT or SUPERVISOR)
- Public supervisor survey endpoint (mirrors UC04/06 token pattern):
  - `GET /api/v1/supervisor/survey/validate?token=` — validate survey token
  - `POST /api/v1/supervisor/survey/verify` — OTP verification
  - `POST /api/v1/supervisor/survey/submit` — submit structured survey data
- Authenticated student survey endpoint:
  - `POST /api/v1/survey/student/submit` — submit student feedback (JWT required, tied to a finalized registration)
- Coordinator/admin view endpoints:
  - `GET /api/v1/survey-responses` — list all responses (COORDINATOR/ADMIN)
  - `GET /api/v1/survey-responses/{id}` — detail view

**Frontend:**
- Wire `features/supervisor/survey/` pages to real supervisor survey endpoints
- Wire `features/student/survey/` page to `POST /api/v1/survey/student/submit` (appears after finalization)
- Wire `features/coordinator/survey-responses.tsx` to `GET /api/v1/survey-responses`

**Acceptance criteria:**
- Supervisor receives survey link, verifies OTP, submits structured form data
- Student can submit feedback from their dashboard after finalization
- Coordinator can see all submitted survey responses in the dashboard

---

## Maula

### Frontend Cleanup — Remove Dead Mock Pages and Unimplemented Features

**Task:**
- Remove or clearly stub out any frontend pages/components that have no backend implementation plan and will not be wired by demo day
- Specific targets: any UI under UC13/14 settings that goes beyond profile + password reset, notification preferences UI (if not backed by UC15 backend), display/appearance settings if purely decorative
- Remove dead files: confirm `company-info-form.tsx` and `register-company-form-context.tsx` are gone or intentional
- Audit `features/admin/index.tsx` mock data — replace with loading states until Joshua's endpoints land

**Acceptance criteria:**
- No page in the app shows obviously fake/hardcoded data or broken placeholder UI during the demo
- Dead routes either redirect or show a clean "coming soon" state

---

### Frontend Bug Fixes

**Bugs to fix (from CLAUDE.md critical issues):**

1. **Coordinator approve button race** — `onClick` sets `setAction('approve')` then immediately calls `handleAction()` before state updates. Fix: pass action directly to handler rather than reading from state.

2. **PDF endpoints via `window.open` → 401** — `review-commitment.tsx` and `finalize-registration.tsx` use `window.open()` for PDF URLs, which sends no `Authorization` header. Fix: fetch as blob through `$api.GET`, create object URL, open that instead.

3. **`$api.DELETE` template literal** — replace `$api.DELETE(\`/api/v1/registrations/${id}\`)` with typed `params.path` form.

4. **`hooks-finalize.ts` unused hook** — remove `useFinalizeInternship` or wire it; don't leave dead hook files.

5. **`handleSignatureCapture` uses `prompt()`** — replace with a canvas/signature-pad component in `features/supervisor/evaluation.tsx`.

**Acceptance criteria:**
- Coordinator approve action works on first click
- PDF documents open correctly in the advisor and coordinator finalization views
- No TypeScript type bypasses via template literal DELETE calls

---

## Notes

- **UC11 audit logging** is out of scope for DEL5. The admin user management above covers the admin panel's demo value.
- **UC15 in-app notifications** are out of scope. Email notifications (verified by Taha's audit) are sufficient.
- **MR review gate:** All MRs go through Ufuk before merge. Open your MR as soon as the feature is testable, not when it's "perfect."
- **Demo script** must explicitly show a delete/withdraw operation (grader feedback from Demo 1).