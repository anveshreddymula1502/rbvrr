# RBVRR – project rules

## What this is
Mobile app (iOS + Android) and web admin panel for Raja Bahadur Venkata Rama Reddy High School.
App name: RBVRR. Nursery to Class 10.
Roles: admin, teacher, parent, alumni. Students do not have their own login:
they use their parent's login and the child switcher (decided Nov 2026).

## Stack (do not add new libraries without asking me)
- Expo (latest stable SDK), TypeScript strict, Expo Router
- React Native Paper for UI, TanStack Query for data, React Hook Form + Zod for forms
- Supabase: Postgres, Auth (phone OTP), Storage, Edge Functions

## Code rules
- Keep it simple. Prefer plain, readable code over clever abstractions.
- One feature = one folder in src/features/<name>/ with api.ts, hooks.ts, components/.
- Screens in app/ stay thin: they call hooks and render components.
- Routes: app/(auth), app/parent, app/teacher, app/admin. Import src code via `@/` (e.g. `@/components/...`).
- All Supabase calls go through src/features/*/api.ts. Never call supabase from a screen.
- Every screen handles loading, empty and error states using shared components.
- Use types from src/types/database.ts (regenerate after each migration).
- No hard-coded colours or school names; use src/theme and the school table.
- Files under 200 lines; split if larger.

## Database rules
- Every schema change is a new SQL file in supabase/migrations/. Never edit old migrations.
- Every table has Row Level Security enabled with explicit policies.
- Parents may only see data for students linked in parent_students.
- Teachers may only write data for classes/subjects assigned to them.

## Workflow
- Before coding a feature, show me a short plan and wait for OK.
- After coding: run `npx tsc --noEmit`, `npm run lint`, `npm test`, and fix errors.
  If migrations or supabase/seed.sql changed, also run `npm run test:db`.
- Write at least one test per feature api/hook.
- Update docs/CHANGELOG.md with one line per change.
- At the end of each plan step, update docs/STATUS.md (step, commit, decisions, open items).

## Commands
- npx expo start            # dev server
- npx expo install <pkg>    # add a package (picks the SDK-compatible version)
- npx supabase db push      # apply migrations
- npm run gen:types         # regenerate database types
- eas build -p android --profile preview