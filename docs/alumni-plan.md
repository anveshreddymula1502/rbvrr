# Plan: Alumni view, alumni onboarding, and mixed families

## Context

RBVRR was built for parents first (Phase 2 done; fees done early). Teacher (Phase 3) and
admin (4.1) views are next, but the developer wants the **alumni** side planned now (plan
step 6.5), because:

- The school has **no alumni portal or records system**, so onboarding must work from zero.
- Real families mix states: **one child still studying, a sibling already passed out**.
  Old schools also have **alumni who are now parents (or teachers)** of current students.

Today the database already has an `alumni` value in `user_role`, and `homeRouteFor()`
(`src/features/auth/homeRoute.ts`) sends alumni to a "coming soon" screen. Nothing else exists.

Decisions taken with the developer:
- **Onboarding: both paths.** (1) Each year's Class 10 batch is enrolled at year-end promotion;
  (2) older alumni use "Former student? Request access" on the login screen; the office approves.
- **Directory: all approved alumni** can browse all batches; each alumnus chooses what is shown.
- **Parents keep read-only history** of a child who has passed out.

## Core idea: alumni is a membership, not a login type

One phone number = one login = one person (`profiles`). A person's **role** stays what it is
today (`admin` / `teacher` / `parent`), and being an alumnus is an **extra membership** stored
in a new `alumni` table. People who are *only* alumni get role `alumni`.

| Situation | How it works |
| --- | --- |
| Live child + alumni sibling (e.g. Arjun studying, elder brother Ravi passed out 2024) | Ravi is a separate person with **his own phone** and his own alumni login. Parent Venkat's app is unchanged, plus **Ravi under "Past students"** (read-only history). |
| Alumnus who is now a parent (Venkat, batch 1998) | Same phone, same login: role `parent` + an approved `alumni` row. Parent app as today, with an **Alumni** item in the ☰ menu. Same for teachers. |
| Alumni sibling has no phone of their own (shares the parent's) | Not supported — one number can be one person. The approval screen warns "this number belongs to parent Venkat Rao" and the office asks for the alumnus's own number. |
| Parent whose children have *all* passed out | Parent app shows "Your child has passed out" with Past students history (instead of "no children linked"); the office can deactivate later. |
| Recent Class 10 graduates (age ~15–16, **minors**) | Enrolled as alumni, get news and reunions, but are **not listed in the directory and never share a phone until 18** (DPDP Act: children's data). |

## Data model (one new migration, never edit old ones)

`supabase/migrations/2026xxxx_alumni.sql`:

- **`students`**: add `passed_out_year smallint` (set by the year-end promotion; `is_active=false`
  already exists). Existing `is_parent_of_student()` does not check `is_active`, so parents can
  still read a passed-out child's records — that gives the read-only history for free.
- **`alumni`** (approved members): `id`, `profile_id unique → profiles`, `student_id → students`
  (nullable, link to their old record when matched), `batch_year smallint` (year passed out),
  `dob date` (for the under-18 rule), `city`, `profession`, `organisation`, `linkedin_url`,
  privacy flags `share_city/share_profession/share_linkedin` (default true), `share_phone`
  (default false), `created_at`.
- **`alumni_requests`** (people asking to join, no login yet): `full_name`, `phone`, `batch_year`,
  `admission_no` (optional), `last_class`, `city`, `profession`, `message`, `consent_at`,
  `status pending/approved/rejected`, `review_note`, `reviewed_by/at`, `matched_student_id`.
- **Notices/events for alumni**: extend `notice_audience` with `alumni`; add
  `events.for_alumni boolean default false`. Alumni see only those; parents/teachers do not see
  alumni notices unless they are alumni too.
- **Helpers** (same style as `supabase/migrations/20261111000002_security_policies.sql`):
  `is_alumni()` (approved `alumni` row for `auth.uid()`), `is_adult_alumnus(id)`.
- **`alumni_directory` view**: name, batch, and only the fields each person shares; rows only for
  adults; readable only when `is_alumni()`. No raw access to `alumni` beyond your own row.
- **RLS**: alumni read/update only their own `alumni` row (profile + privacy); admins everything;
  `alumni_requests` has **no anon/authenticated insert** — requests come in via an Edge Function.
- **Admin functions** (callable from Studio until the admin panel, like `confirm_fee_claim`):
  `approve_alumni_request(id, student_id)` → creates the auth user by phone (or reuses an
  existing parent/teacher login) + `alumni` row; `reject_alumni_request(id, note)`;
  `enrol_graduates(batch_year)` used by the year-end tool.

## Onboarding flows

1. **Request access (older alumni)** — login screen gets a quiet link "Former student? Request
   access" → form screen (reuses `AuthScreen` from `src/features/auth/components/AuthScreen.tsx`):
   name, mobile, year passed out, last class, optional admission no., city, profession, consent
   checkbox. Submits to Edge Function `supabase/functions/request-alumni-access/` (validates with
   zod, rate-limits per phone and IP, rejects duplicates) which inserts into `alumni_requests`.
   Self sign-up **stays off**: the person can log in only after approval, and the OTP at first
   login proves they own the number.
2. **Office approval** — office matches the request to old records (name + batch + admission no.)
   and approves; the app user then logs in normally. `docs/alumni.md` gives the Studio SQL until
   the admin panel has a screen (same approach as `docs/fees.md`).
3. **Year-end graduates** — when the promotion tool (plan 8.1) marks Class 10 as passed out, the
   office records each graduate's **own** mobile and runs `enrol_graduates(year)`; they are
   alumni immediately (approved, linked to their student record, under-18 rule applies).

## Alumni app (role `alumni`, and the ☰ "Alumni" item for parent/teacher alumni)

`app/alumni/` with the same look and parts as the parent app:
- **Home**: alumni news (notices with audience `alumni`, opened in `NoticeSheet`) and the next
  reunion (`EventSheet`). Reuses `HomeRows`, `SectionHeader`, `BottomSheet`.
- **Directory**: search by name, filter by batch (week-strip-style batch chips via `FilterChips`);
  tap a person → sheet with what they share; phone only if shared.
- **My profile**: edit city/profession/organisation/LinkedIn and the privacy switches.
- **☰ menu**: reuse `SideMenu` with a role-specific item list (`PARENT_MENU` becomes per role).
- Gallery joins later with plan step 6.2.

Routing: `homeRouteFor()` sends role `alumni` to `/alumni`; `RoleGate` used as today.

## Parent changes (read-only history)

- `fetchMyChildren` (`src/features/children/api.ts`) also returns passed-out children, marked;
  `ChildProvider` keeps only current children in the switcher.
- Profile "Children" (`ChildrenDetails`) gains **Past students** ("Ravi · Passed out 2024")
  with read-only fee receipts (fees already work per child/year) and, once 3.4 exists, results.
- `ChildProvider`'s empty state: "Your child has passed out" when all children are past students.

## Phasing

| Step | What | Depends on |
| --- | --- | --- |
| A | Migration, RLS helpers, directory view, admin functions, pgTAP tests, demo data (an alumni-only user, a parent who is an alumnus, a passed-out sibling) | — |
| B | Request-access link, form, Edge Function, `docs/alumni.md` office guide | A |
| C | Alumni app: Home, Directory, Profile & privacy; ☰ Alumni item for parent/teacher alumni | A |
| D | Parent "Past students" history and passed-out empty state | A |
| E | Year-end enrolment (`enrol_graduates`) and admin screens (requests queue, alumni news/events) | plan 8.1, 4.1 |

A–D can be built now (office uses Studio, as with fees); E comes with the admin panel.

## Verification

- **pgTAP** (`supabase/tests/database/rls.test.sql`): alumni see only shared directory fields;
  minors not listed; parents/teachers don't see alumni notices; anon/parents cannot insert
  `alumni_requests` or call approve; approving reuses an existing parent login.
- **Jest**: routing for alumni and parent-alumni; directory filters; request form validation;
  past-student display; menu items per role.
- **Live checks** with `scratchpad/check/*.mjs` style scripts against local Supabase (request →
  approve → OTP login as the new alumnus).
- **Browser screenshots** with the Playwright scripts (`scratchpad/shots-tool/`) for each screen.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:db`; update `docs/STATUS.md`
  (decisions + step 6.5 progress) and `docs/CHANGELOG.md`.

## Open items for the school

- Real **mobile numbers of graduating students** each year (their own, not parents').
- Who in the office **approves alumni requests**, and how they verify old students (registers).
- Whether alumni news/reunions are managed by the office or an alumni coordinator.
