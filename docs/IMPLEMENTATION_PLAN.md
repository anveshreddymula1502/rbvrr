# RBVRR – Development Plan (Nursery to 10th)

Nov 11, 2026 · @Anvesh

## Overview

Build one cross-platform app (iOS + Android from one codebase) that a single developer can maintain with Claude Code, shipping an MVP in about 8–10 weeks of part-time work. The app connects parents, students, teachers and the school office for Nursery to Class 10, with a small alumni corner because you are building it as an alumnus.

**Who uses it**

| Role | What they mainly do |
| --- | --- |
| Parent | See notices, homework, attendance, marks, fees, calendar; message class teacher |
| Student (Class 6–10) | Same as parent view, read-only, for their own profile |
| Teacher | Post homework and notices for their classes, mark attendance, enter marks |
| Admin / office | Manage students, classes, teachers, fees, school-wide notices and events |
| Alumni | Register, see alumni news and events, school gallery |

Nursery to Class 5 students do not log in; their parents do. One parent login can see several children (siblings).

**Guiding principles (keep it simple)**

- One codebase, one backend, no custom server to run. Expo (React Native) for the app, Supabase for login, database, file storage and security rules.
- Admin work happens in a small web admin panel built from the same Expo code (Expo web), not a second project.
- Phone-number OTP login for parents; no passwords to reset.
- Every feature is a plain list + detail screen backed by one table. No real-time chat, no video, no AI features in v1.
- Security lives in the database (Row Level Security), so a bug in the app cannot leak another child's data.
- Ship the MVP to one school first, then add features only when the school asks for them.

## Features

The MVP has 9 features that cover what parents check daily; everything else waits for Phase 2 or later. Release the MVP first and let real usage decide what comes next.

| # | Feature | Who uses it | What it does | Release |
| --- | --- | --- | --- | --- |
| 1 | Login and profiles | All | Phone OTP login; parent sees list of their children; role-based home screen | MVP |
| 2 | Notice board / circulars | All | School-wide or class-wide notices with optional PDF/image; push notification | MVP |
| 3 | Homework / diary | Parent, student, teacher | Teacher posts homework per class + subject with due date and attachment | MVP |
| 4 | Attendance | Teacher, parent | Teacher marks present/absent per class per day; parent sees monthly calendar + % | MVP |
| 5 | School calendar and events | All | Holidays, exams, PTMs, annual day; list + month view | MVP |
| 6 | Timetable | Parent, student, teacher | Weekly class timetable (image or simple table per class) | MVP |
| 7 | Exam results / report card | Parent, student, teacher | Teacher enters marks per exam per subject; parent sees marks and PDF report card | MVP |
| 8 | Push notifications | All | Alerts for new notice, homework, absence, results | MVP |
| 9 | Admin panel (web) | Admin | Add classes, sections, students, parents, teachers; bulk import from CSV | MVP |
| 10 | Fee status and receipts | Parent, admin | Shows fee dues and paid status; admin marks payments; downloadable receipt | Phase 2 |
| 11 | Photo gallery | All, alumni | Albums of school events | Phase 2 |
| 12 | Leave application | Parent, teacher | Parent applies leave for child; class teacher approves | Phase 2 |
| 13 | Parent–teacher messages | Parent, teacher | Simple one-to-one text messages (not live chat), office hours only | Phase 2 |
| 14 | Alumni corner | Alumni, admin | Alumni sign-up (admin approves), batch-wise directory, alumni news and reunions | Phase 2 |
| 15 | Transport info | Parent | Bus route, stop, driver contact (static info) | Phase 2 |
| 16 | Online fee payment | Parent | Razorpay / UPI payment link | Later |
| 17 | Live bus tracking, library, multi-school, Hindi/Telugu UI | — | Only if the school asks | Later |

**Deliberately left out of v1:** live chat, video classes, online exams, payments inside the app, AI features. Each adds ongoing cost or support work that a small school team cannot carry.

**Screens per role (MVP)**

- **Parent / student:** Home (child switcher + today's summary), Notices, Homework, Attendance, Calendar, Timetable, Results, Profile.
- **Teacher:** Home (my classes), Mark attendance, Post homework, Post notice, Enter marks, Profile.
- **Admin (web):** Dashboard, Classes & sections, Students, Parents, Teachers, Notices, Events, Exams, CSV import.

## Tech stack

Use Expo (React Native + TypeScript) with Supabase: one language for everything, no server to maintain, and Claude Code knows both very well.

| Layer | Choice | Why |
| --- | --- | --- |
| Mobile app | Expo (React Native), TypeScript, latest stable SDK | One codebase for iOS, Android and web admin; huge community |
| Navigation | Expo Router (file-based) | Screens = files in `app/`; easy to find and change |
| UI | React Native Paper | Ready-made Material components; consistent look with little custom CSS |
| Data fetching | TanStack Query + Supabase JS client | Caching, pull-to-refresh, loading states for free |
| Forms | React Hook Form + Zod | Simple validation shared by app and admin |
| Backend | Supabase (Postgres, Auth, Storage, Edge Functions) | Login, database, file uploads and security rules in one hosted service |
| Login | Supabase phone OTP (SMS via Twilio/MSG91) | Parents in India mostly use phone numbers, not email |
| Push | Expo Notifications + one Supabase Edge Function | Free, works on both platforms |
| Build & release | EAS Build, EAS Submit, EAS Update | Builds iOS without a Mac; over-the-air fixes without store review |
| Admin panel | Same Expo app on web (`/admin` routes), hosted on Vercel or Netlify | No separate project |
| Testing | Jest + React Native Testing Library; Maestro for a few end-to-end flows | Light, enough for a small app |
| Errors | Sentry (free tier) | Know when the app crashes on a parent's phone |

**Why not Flutter or native?** Flutter is also fine, but TypeScript lets the app, admin panel and database scripts share one language, and Expo's EAS removes the need for a Mac and Xcode for most of the work.

**What you need to start:** a laptop with Node.js LTS, Git and VS Code; a GitHub account; a Supabase account; an Expo account; an Android phone with Expo Go for testing. A Mac is optional thanks to EAS Build, but helpful for iOS simulator testing.

## Architecture and data model

The app talks directly to Supabase; Row Level Security decides who can read or write each row, and one Edge Function sends push notifications.

&#91;embedded content: system architecture · 3 user types, 1 app, 1 backend\]

There is no custom server: the highlighted database rules are what keep each family's data private.

**Folder structure**

```
school-app/
  CLAUDE.md                 # rules for Claude Code (see below)
  app.config.ts             # Expo config (name, icons, bundle ids)
  app/                      # Expo Router screens
    (auth)/login.tsx, verify-otp.tsx
    (parent)/_layout.tsx    # bottom tabs for parent/student
      index.tsx, notices/, homework/, attendance/, calendar/, results/, profile.tsx
    (teacher)/_layout.tsx
      index.tsx, attendance/, homework/, notices/, marks/
    admin/                  # web-only admin panel
      index.tsx, students/, classes/, teachers/, notices/, events/, exams/, import.tsx
  src/
    lib/supabase.ts         # single Supabase client
    features/<feature>/     # api.ts (queries), hooks.ts, components/
    components/             # shared UI: Screen, EmptyState, ListItem, FilePicker
    theme/                  # colours, school logo, fonts
    types/database.ts       # generated from Supabase
  supabase/
    migrations/             # SQL files, one per change
    seed.sql                # demo school data
    functions/send-push/    # Edge Function
  docs/                     # feature notes, release checklist
```

**Database tables (Postgres in Supabase)**

| Table | Key columns | Notes |
| --- | --- | --- |
| `school` | id, name, logo\_url, address, phone, academic\_year | One row; keeps the app re-usable for another school |
| `profiles` | id (= auth user), full\_name, phone, role (admin/teacher/parent/student/alumni), push\_token | One per login |
| `classes` | id, name (Nursery, LKG, UKG, 1–10), section (A/B), class\_teacher\_id | 13 grades × sections |
| `subjects` | id, class\_id, name, teacher\_id |  |
| `students` | id, admission\_no, full\_name, dob, class\_id, roll\_no, photo\_url, profile\_id (nullable) | profile\_id only for Class 6–10 student logins |
| `parent_students` | parent\_id, student\_id, relation | Many-to-many: siblings, two parents |
| `notices` | id, title, body, attachment\_url, audience (all/class), class\_id, created\_by, created\_at |  |
| `homework` | id, class\_id, subject\_id, title, details, due\_date, attachment\_url, created\_by |  |
| `attendance` | id, student\_id, date, status (present/absent/leave), marked\_by | Unique on (student\_id, date) |
| `events` | id, title, description, start\_date, end\_date, type (holiday/exam/event/ptm) |  |
| `timetables` | id, class\_id, day\_of\_week, period, subject\_id, start\_time, end\_time | Or one image per class to start |
| `exams` | id, name (Unit Test 1, Half-yearly, Annual), class\_id, date |  |
| `marks` | id, exam\_id, student\_id, subject\_id, marks\_obtained, max\_marks, grade |  |
| `report_cards` | id, exam\_id, student\_id, pdf\_url | Optional uploaded PDFs |
| Phase 2 | `fees`, `fee_payments`, `gallery_albums`, `gallery_photos`, `leave_requests`, `messages`, `alumni_profiles`, `transport_routes` | Added as each feature ships |

**Storage buckets:** `notices`, `homework`, `report-cards`, `gallery`, `avatars`. Private by default; files served through signed URLs.

**Security rules in plain words:** parents read only rows linked to their children (via `parent_students`); teachers read and write only rows for classes they teach; students read only their own rows; admins can do everything; nobody can read another family's phone numbers.

## Roadmap

The MVP reaches the app stores in about 10 weeks at 10–12 hours a week, with a one-class pilot before the whole school. Each phase ends with something you can show the principal.

| Phase | Weeks | What gets built | Done when |
| --- | --- | --- | --- |
| 0. Groundwork | 0–1 | Meet the principal, get written approval, collect logo, colours, class list, sample data; create accounts | School agrees on MVP scope and a staff contact |
| 1. Foundation | 1–2 | Expo project, Supabase schema + security rules, OTP login, role-based navigation, theme | You can log in as parent, teacher and admin with seed data |
| 2. Parent read features | 3–4 | Notices, homework, calendar, timetable, child switcher, home summary | A parent sees real-looking data for two children |
| 3. Teacher tools | 5–6 | Mark attendance, post homework and notices with attachments, enter marks; parent attendance + results screens | A teacher completes a day's work in under 5 minutes |
| 4. Admin panel + push | 7–8 | Web admin, CSV import of students/parents, push notifications | Office staff load the full school without your help |
| 5. Pilot and release | 9–10 | Pilot with one class (about 30 families) for 2 weeks, fix issues, store listings, privacy policy, release | App live on Play Store and App Store |
| 6. Phase 2 features | Month 3–5 | Fees, gallery, leave requests, messages, alumni corner, transport | Added one at a time, each released on its own |

**Rule for every phase:** build → test on a real Android phone → commit → show someone at the school. Do not start the next phase with open bugs from the last one.

## Working with Claude Code

A good `CLAUDE.md` plus one small feature per session keeps the code consistent; Claude Code reads this file at the start of every session.

**Save this as `CLAUDE.md` in the project root (Prompt 1.1 creates it for you):**

```markdown
# RBVRR – project rules

## What this is
Mobile app (iOS + Android) and web admin panel for <SCHOOL NAME>, Nursery to Class 10.
Roles: admin, teacher, parent, student (Class 6-10 only), alumni.

## Stack (do not add new libraries without asking me)
- Expo (latest stable SDK), TypeScript strict, Expo Router
- React Native Paper for UI, TanStack Query for data, React Hook Form + Zod for forms
- Supabase: Postgres, Auth (phone OTP), Storage, Edge Functions

## Code rules
- Keep it simple. Prefer plain, readable code over clever abstractions.
- One feature = one folder in src/features/<name>/ with api.ts, hooks.ts, components/.
- Screens in app/ stay thin: they call hooks and render components.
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
- Write at least one test per feature api/hook.
- Update docs/CHANGELOG.md with one line per change.

## Commands
- npx expo start            # dev server
- npx supabase db push      # apply migrations
- npm run gen:types         # regenerate database types
- eas build -p android --profile preview
```

**How to work session by session**

1. Start each feature with a fresh session (or `/clear`) so old context does not confuse the new task.
2. Use plan mode (Shift+Tab) for anything bigger than a small fix; read the plan before approving.
3. Paste the prompt for that step from the next section, filling in anything in `<angle brackets>`.
4. Run the app on your phone and click through it yourself. Tell Claude exactly what you saw if something is wrong (screenshot + steps).
5. Commit to Git after every working step: `git add . && git commit -m "<feature>"`. You can always go back.
6. Once a week, run the "Review and clean up" prompt (8.3) to keep the code tidy.

**Tips:** keep secrets (Supabase service key, SMS keys) in `.env` and never paste them into prompts; ask Claude to explain any code you do not understand, because you will maintain it; if Claude goes in circles on a bug, stop, `/clear`, and describe the bug fresh with the exact error message.

## Claude Code prompts

Run these in order, one per session, and commit after each one works. Replace anything in `<angle brackets>`.

### Phase 1 – Foundation

**1.1 Create the project and CLAUDE.md**

```text
Create a new Expo app in this folder called "school-app" using the latest stable Expo SDK, TypeScript (strict) and Expo Router with the tabs template removed (start clean).
Install: react-native-paper, @tanstack/react-query, @supabase/supabase-js, react-hook-form, zod, @hookform/resolvers, expo-secure-store, expo-notifications, expo-document-picker, expo-image-picker, date-fns.
Set up ESLint + Prettier, Jest with React Native Testing Library, and npm scripts: lint, test, typecheck, gen:types.
Create the folder structure: app/(auth), app/(parent), app/(teacher), app/admin, src/lib, src/features, src/components, src/theme, src/types, supabase/migrations, docs.
Create CLAUDE.md with the project rules I paste below, and a README explaining how to run the app.
<paste the CLAUDE.md from the plan>
Show me the plan first.
```

**1.2 Theme and shared components**

```text
Create a theme in src/theme using React Native Paper's MD3 theme with primary colour <#hex> and secondary <#hex> (our school colours), plus light and dark variants.
Create shared components in src/components: Screen (safe area + scroll + pull-to-refresh), LoadingView, EmptyState (icon + message), ErrorView (message + retry), ListCard, SectionHeader, AttachmentLink (opens PDF/image), DateBadge.
Wrap the app in PaperProvider and QueryClientProvider in app/_layout.tsx.
Add a simple storybook-style screen at app/dev/components.tsx (only in dev) showing every component.
```

**1.3 Database schema and security**

```text
Set up Supabase locally with the Supabase CLI and create the first migration in supabase/migrations for these tables:
school, profiles, classes, subjects, students, parent_students, notices, homework, attendance, events, timetables, exams, marks, report_cards.
<paste the "Database tables" table from the plan>
Requirements:
- profiles.id references auth.users; role is an enum (admin, teacher, parent, student, alumni).
- Add sensible foreign keys, not-null constraints, created_at defaults and indexes on class_id, student_id, date.
- Enable Row Level Security on every table. Write policies so that: admins can do everything; teachers read/write only for classes they are class teacher of or teach a subject in; parents read only data for students linked in parent_students; students read only their own data.
- Write helper SQL functions is_admin(), is_teacher_of_class(class_id), is_parent_of_student(student_id) and use them in policies.
- Create storage buckets notices, homework, report-cards, gallery, avatars (private) with matching policies.
- Create supabase/seed.sql with a demo school: classes Nursery, LKG, UKG, 1-10 with section A, 2 teachers, 4 parents, 8 students, a few notices, homework, events and marks.
- Add an SQL test file that checks a parent cannot read another family's student.
Explain each policy in plain English in docs/security.md.
```

**1.4 Phone OTP login and role-based routing**

```text
Implement login with Supabase phone OTP.
- src/lib/supabase.ts: one client, session stored with expo-secure-store, URL and anon key from .env (EXPO_PUBLIC_ vars).
- app/(auth)/login.tsx: phone number input with +91 default, validation with zod.
- app/(auth)/verify-otp.tsx: 6-digit code input, resend after 30 seconds.
- After login, load the user's profile and redirect by role: parent/student -> (parent), teacher -> (teacher), admin -> admin (web) or a "please use the web admin" screen on mobile.
- If a phone number has no profile, show "Your number is not registered with the school. Please contact the office." with the school phone from the school table.
- Add sign out in a Profile screen.
- For local testing, document how to use Supabase test OTP numbers.
```

### Phase 2 – Parent and student features

**2.1 Parent home and child switcher**

```text
Build the parent area in app/(parent) with bottom tabs: Home, Notices, Homework, Calendar, More.
"More" lists: Attendance, Timetable, Results, Profile.
Add a child switcher at the top of Home (avatar + name + class) for parents with several children; store the selected child in a small React context and remember it with secure store.
Home shows today's summary for the selected child: today's attendance status, homework due today/tomorrow, latest 3 notices, next upcoming event.
For student logins (Class 6-10), hide the switcher and use their own student record.
Put queries in src/features/home/api.ts and hooks.ts.
```

**2.2 Notices**

```text
Build the Notices feature in src/features/notices and app/(parent)/notices.
- List: newest first, title, date, short preview, an "unread" dot (track read state locally), filter chips: All / School / My class.
- Detail: title, date, full body, attachment opens in the device viewer (signed URL from storage).
- Pull to refresh and infinite scroll (20 per page).
- Parents see notices where audience = all or class_id = their child's class.
Add tests for the api functions with a mocked supabase client.
```

**2.3 Homework**

```text
Build the Homework feature for parents/students.
- Group by date (Today, Tomorrow, This week, Earlier), each card shows subject, title, due date, attachment icon.
- Detail screen with full details and attachment.
- Filter by subject.
Reuse the patterns from the notices feature; do not duplicate shared code.
```

**2.4 Calendar and timetable**

```text
Build two screens:
1) Calendar: month view with coloured dots by event type (holiday, exam, event, PTM) and a list of events for the selected day; also an "Upcoming" list. Use a lightweight calendar library (suggest one and wait for my OK).
2) Timetable: weekly timetable for the selected child's class, one tab per weekday, each period shows time, subject and teacher. If a class has no timetable rows, show an uploaded image instead if present, else an empty state.
```

### Phase 3 – Teacher tools

**3.1 Teacher home and attendance marking**

```text
Build the teacher area in app/(teacher) with tabs: Home, Attendance, Homework, Notices, Marks.
Home shows the teacher's classes and today's tasks (attendance not yet marked, homework posted today).
Attendance screen:
- Pick class (only classes where they are class teacher) and date (default today, cannot pick future dates).
- Show the student list by roll number with everyone "Present" by default; tap to toggle Absent, long-press for Leave.
- "Mark all present" button, a summary bar (present/absent counts), and Save with a confirmation.
- Upsert on (student_id, date) so re-saving edits the same day.
- Works on slow networks: show saving state, and keep unsaved changes if saving fails.
```

**3.2 Parent attendance view**

```text
Build the parent Attendance screen: month calendar where each day is green (present), red (absent), yellow (leave) or grey (holiday/no record), monthly and yearly attendance percentage at the top, and a list of absent days.
Holidays come from the events table.
```

**3.3 Post homework and notices**

```text
Build teacher screens to create, edit and delete homework and notices.
- Homework form: class, subject (only the teacher's subjects), title, details, due date, optional attachment (PDF or image, max 5 MB, compress images).
- Notice form: audience (my class / whole school only if admin), title, body, optional attachment.
- Upload attachments to the correct storage bucket under <class_id>/<uuid>.
- Teachers see a list of what they posted with edit/delete.
- Validate with zod and show friendly errors.
```

**3.4 Marks entry and results**

```text
Build marks entry for teachers and results for parents.
Teacher: pick exam -> class -> subject, see a grid of students with a marks input each (number, 0 to max_marks), save all at once, show who is missing marks.
Grade calculation: a single function in src/features/results/grading.ts using this scale: <A1 91-100, A2 81-90, B1 71-80, B2 61-70, C1 51-60, C2 41-50, D 33-40, E below 33> (make it easy to change).
Parent: list of exams; tap an exam to see marks per subject, total, percentage and grade, plus "Download report card" if a PDF exists.
Nursery to UKG: show descriptive remarks instead of marks (add a remarks column if needed via a new migration).
Write unit tests for grading.ts.
```

### Phase 4 – Admin panel and push notifications

**4.1 Web admin panel**

```text
Build a web-only admin panel under app/admin using the same Expo project (Expo web). Block these routes on mobile.
Layout: left sidebar (Dashboard, Classes, Students, Parents, Teachers, Notices, Events, Exams, Import, School settings), data tables with search, sort and pagination.
- Dashboard: counts of students per class, today's attendance % per class, recent notices.
- CRUD screens for each entity with forms validated by zod.
- Students screen: link parents (search by phone) and set roll numbers.
- Teachers screen: assign class teacher and subjects.
- School settings: name, logo, address, phone, academic year.
Only users with role admin can access; everyone else sees "Not authorised".
Keep components simple; reuse React Native Paper DataTable.
```

**4.2 CSV bulk import**

```text
Add an Import page in the admin panel to upload a CSV of students with columns:
admission_no, full_name, dob, class, section, roll_no, father_name, father_phone, mother_name, mother_phone.
- Show a preview table with row-level validation errors before importing.
- Create or update students by admission_no, create parent profiles by phone if missing, and link them in parent_students.
- Do the import in a Supabase Edge Function using the service role key (never expose it to the app).
- Provide a downloadable sample CSV template.
- Show a summary: created, updated, skipped with reasons.
```

**4.3 Push notifications**

```text
Add push notifications with expo-notifications.
- On login, ask permission, get the Expo push token and save it to profiles.push_token (support multiple devices: create a push_tokens table via a new migration).
- Create a Supabase Edge Function send-push that takes a list of profile ids, title, body and a deep link, and sends via the Expo push API in batches of 100.
- Trigger it with database webhooks or after-insert calls for: new notice (audience), new homework (class parents), absence marked (that child's parents), results published (class parents).
- Tapping a notification opens the right screen (deep link).
- Add a notification settings screen where parents can turn off homework alerts.
```

### Phase 5 – Pilot and store release

**5.1 Polish and accessibility pass**

```text
Review every screen for: loading/empty/error states, readable font sizes (support system font scaling), touch targets at least 44pt, colour contrast, Android back button behaviour, keyboard covering inputs, and slow-network behaviour.
List the problems you find as a checklist in docs/polish.md, then fix them one screen at a time.
```

**5.2 Build configuration**

```text
Prepare the app for release with EAS.
- app.config.ts: app name "RBVRR", bundle id com.rbvrr.app, version 1.0.0, icons and splash from assets/ (tell me the sizes I need to provide).
- eas.json with development, preview (internal APK) and production profiles, and EAS Update channels.
- Environment variables for each profile.
- Add Sentry for crash reporting.
- Write docs/release.md with the exact commands for building, submitting to Play Store and App Store, and pushing an over-the-air update.
```

**5.3 Store listing and privacy**

```text
Write these for me as markdown files in docs/store/:
1) Play Store and App Store listing text (short and full description, keywords) for a school app of RBVRR, Nizamabad.
2) A privacy policy in plain English covering what data we collect (names, phone numbers, class, attendance, marks, photos), why, who can see it, how long it is kept, how parents can request deletion, and that data is about children and handled under India's DPDP Act with parental consent. Mark anything a lawyer should check.
3) Answers for the Google Play Data Safety form and Apple App Privacy questions based on our actual code.
4) A one-page guide for parents on how to install and log in, and one for teachers.
Also add an in-app "Delete my account" request option (required by both stores).
```

### Phase 6 – Phase 2 features (one per session)

**6.1 Fees**

```text
Add a Fees feature. New migration: fee_structures (class_id, term, amount, due_date), fee_payments (student_id, fee_structure_id, amount_paid, paid_on, mode, receipt_no, recorded_by).
Admin: define fees per class per term, record payments, see a defaulters list per class, export CSV.
Parent: see dues and paid terms per child, download a PDF receipt (generate with an Edge Function).
No online payment yet. RLS: parents read only their children's rows.
```

**6.2 Gallery**

```text
Add a Photo Gallery: albums (title, date, cover) and photos in the gallery bucket. Admin uploads multiple photos at once (resize to max 1600px before upload). Parents and alumni see an album grid and a full-screen swipe viewer with pinch to zoom. Use thumbnails in lists to save data.
```

**6.3 Leave requests**

```text
Add Leave Requests: parent picks child, from/to dates, reason; class teacher sees pending requests and approves/rejects with a note; on approval, attendance for those dates is set to "leave". Push notification to the parent on decision.
```

**6.4 Parent–teacher messages**

```text
Add simple messaging between a parent and their child's class teacher (not group chat, no real-time typing). Threads per student; text only plus one optional image; teacher can mark a thread closed. Teachers only receive message notifications between <8am and 6pm>. Admin can view threads if a complaint is raised.
```

**6.5 Alumni corner**

```text
Add an Alumni section. Alumni sign up with phone OTP and fill: name, passing-out year (batch), current city, profession, optional LinkedIn. Admin approves each request. Approved alumni see: alumni news and reunion events, the gallery, and a batch-wise directory that only shows fields the alumnus chose to share. Add an "Alumni" tab on the login screen.
```

**6.6 Transport info**

```text
Add static Transport info: routes with stops and times, bus number, driver and attendant name and phone. Admin assigns students to a route and stop. Parents see their child's route, stop time and a call button. No live tracking.
```

### 7 – Debugging prompts

**7.1 Fix a bug**

```text
Bug: <what happened> when I <steps to reproduce> on <Android/iOS, device>. Expected: <what should happen>.
Error message / logs:
<paste exact error>
Find the root cause before changing anything, explain it to me in 2-3 sentences, then fix it and add a test that would have caught it.
```

**7.2 Data not showing**

```text
The <screen> shows nothing for parent <phone> but the data exists in Supabase. Check the RLS policies, the query in api.ts, and the parent_students link for this user. Write an SQL query I can run in the Supabase SQL editor to confirm the cause.
```

### 8 – Maintenance prompts

**8.1 New academic year**

```text
Write an admin "Promote students" tool for the new academic year: move every student to the next class (UKG -> 1, 9 -> 10), mark Class 10 students as passed out (offer to create alumni invites), archive last year's attendance/homework/marks by academic_year without deleting, and show a preview before running. Make it safe to run once only.
```

**8.2 Upgrade dependencies**

```text
Upgrade the Expo SDK and all dependencies to the latest stable versions. Read the Expo upgrade notes first, list breaking changes that affect our code, upgrade, fix type errors and tests, and tell me what to test manually on a phone.
```

**8.3 Review and clean up**

```text
Review the codebase against CLAUDE.md. List: duplicated code, files over 200 lines, screens calling Supabase directly, missing loading/empty/error states, tables without RLS tests, unused dependencies. Fix the top 5 issues and leave the rest as a checklist in docs/tech-debt.md.
```

## Testing, release, costs and upkeep

Running costs stay around ₹2,000–4,000 a month after launch; the main ongoing jobs are the yearly class promotion and two SDK upgrades a year.

**Testing checklist before each release**

- [ ] `npm run typecheck`, `npm run lint`, `npm test` all pass
- [ ] RLS test: parent A cannot see parent B's child (run the SQL test)
- [ ] Log in as each role on a real Android phone and an iPhone (or TestFlight)
- [ ] Mark attendance, post homework with a PDF, enter marks; check the parent sees each and gets a push
- [ ] Try on slow 3G (developer settings) and with airplane mode on/off
- [ ] Large font size and dark mode look correct

**Release steps (summary; Prompt 5.2 writes the exact commands)**

1. Android: `eas build -p android --profile preview` → share the APK with pilot families → `eas build --profile production` → `eas submit -p android` to Play Console (internal test → production).
2. iOS: `eas build -p ios --profile production` → `eas submit -p ios` → TestFlight for teachers → App Store review.
3. Small fixes after launch: `eas update --channel production` (JS changes only; native changes need a new build).

**Approximate costs (check current prices before you buy)**

| Item | Cost | Notes |
| --- | --- | --- |
| Apple Developer Program | $99 / year | Enroll as the school (organisation) if possible, needs a D-U-N-S number |
| Google Play Console | $25 one-time | Also better under the school's account |
| Supabase | Free to start; Pro about $25 / month | Free projects pause when idle, so use Pro once live |
| SMS for OTP (MSG91 / Twilio) | Roughly ₹0.15–0.30 per SMS in India | About 1,000 families ≈ a few hundred rupees a month; DLT template registration needed |
| Expo EAS | Free tier is enough at first | Paid plan only if builds queue too long |
| Admin web hosting (Vercel/Netlify) | Free |  |
| Domain for privacy policy page | About ₹800 / year | Optional; can host on the school website |

**Children's privacy and school ownership**

- Get written permission from the school management before collecting any student data; the school should own the store accounts and Supabase project, with you as developer.
- India's DPDP Act requires verifiable parental consent for children's data: add a consent screen on first parent login and keep a record of it.
- Collect only what you need; no student location tracking, no ads, no analytics SDKs that profile children.
- Both stores have extra rules for apps involving children: answer the target-audience questions honestly (the app's users are parents and staff).
- Have someone legally qualified review the privacy policy before launch.

**Yearly upkeep**

| When | Task | Prompt |
| --- | --- | --- |
| March–April | Promote students to next class, Class 10 to alumni | 8.1 |
| Every \~6 months | Upgrade Expo SDK (stores require recent SDK targets) | 8.2 |
| Monthly | Check Sentry crashes, Supabase usage, backups | 7.1 |
| Every term | Clean-up review | 8.3 |
| Before you step away | Hand over: README, docs/, admin access to a staff member | — |
