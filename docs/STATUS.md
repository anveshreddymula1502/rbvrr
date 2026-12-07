# RBVRR – Project status

Where the build stands against [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).
Updated at the end of every step. Day-by-day detail is in [CHANGELOG.md](CHANGELOG.md).

**Last updated:** 2026-12-07 · **Current phase:** 3 – Teacher tools · **Next step:** 3.4b

## Pick up here

**Where we stopped (2026-12-07):** the **parent app is complete and polished**, teacher
steps **3.1–3.3 are done**, and **3.4a marks entry and approval is done** (commit `ba7ff9c`,
pushed). Next is 3.4b: grading and the parent Results screen.

- Animated intro on start (logo, gold rings, school name, gold line, address; fades to the
  app; Reduce Motion fades only).
- Login + OTP (blue school band, 6 code boxes, auto-verify), always-light white theme, logo with
  white centre, white splash.
- Header child switcher (initials, name, class · roll; dropdown with roll and admission numbers).
- Tabs: Home · Calendar · Fees · Homework · Notices; ☰ side drawer (logo, profile row, all 8
  features, sign out).
- Home: attendance, fees due (with Pay), homework due, unread notices, next event — empty
  sections hidden; notices, homework and events open in a slide-up sheet.
- Fees (step 6.1, parent side): per-term statement, receipts, UPI "Pay now" (choose amount →
  review → UPI app → UTR → office confirms; see [fees.md](fees.md)).
- Homework as a week-strip diary; Notices with Unread (default) / All / General / Class.
- Unread dots: red dot on the Homework and Notices tabs, the ☰ button and those menu items
  while the selected child has homework or notices not opened on this phone.
- Teacher (3.1): tabs Home · Attendance · Homework · Notices · Marks (Marks "coming soon"),
  ☰ menu. Home: "Mark attendance for Class 5-A" until saved, then the totals; homework posted
  today; classes taught. Attendance register: "Marking attendance for Class 5-A" with Change
  (every class the teacher teaches), last 7 days, P / A buttons per student (Present by
  default), All present, confirm sheet; once saved the day is locked (office corrects it).
- Teacher Home (redesigned): greeting + date in the header; "TODAY" checklist with a progress
  bar (attendance per own class, leave requests to review; homework posted shown as info);
  "MY CLASSES" as two-column tiles (role, students, today's attendance, quick actions:
  attendance, homework, notice); tapping a tile opens the class sheet.
  Teacher profile lists "What I teach".
- Teacher homework and notices (3.3): Homework tab by day given, form with class + subject,
  due date, one attachment (file/camera/photo, 5 MB), edit and delete; Notices tab
  (All / Posted by me), notices to a class the teacher teaches; tiles and the class sheet open
  the forms with the class already chosen.
- Teacher marks (3.4a): Marks tab lists every exam and subject taught with progress and status
  (Draft, Waiting for approval, Sent back, Approved and locked); class teachers see marks
  waiting for their approval first. Marks sheet: "Out of", marks (whole or halves), AB for
  absent, remarks for Nursery to UKG; Save draft / Send for approval. The class teacher approves
  or sends back with a note; when every subject is approved the exam is published to parents.
  Teacher Home task "Marks to approve".
- Parent Attendance (3.2, ☰ menu or tap Home's attendance card): this month's and this school
  year's % (from 1 June), month calendar green/red/yellow/grey (holidays from events), day
  details on tap, list of absences in the month; child switcher in the header.
- Leave (6.3, early): parent ☰ Leave (apply on a calendar, reason, withdraw while pending);
  class teacher reviews (Home task "N leave requests to review", ☰ Leave requests, class sheet);
  approved days start A in the register with P locked; only the class teacher can "Cancel leave
  for this day" (a saved Absent becomes Present).
- Alumni: **planned only** in [alumni-plan.md](alumni-plan.md).

**Next, in this order:**
1. **3.4b** Grading (`src/features/results/grading.ts`, A1–E scale) and the parent Results
   screen (exams list, marks per subject, total, %, grade, report card PDF if any).
2. **4.1** Admin panel — also unlocks fee entry, UPI claim review, alumni approvals.
3. Alumni (Phases A–D of [alumni-plan.md](alumni-plan.md)) whenever the developer asks.

**Still to check on a real phone** (cannot be tested in a browser): the login keyboard (header
shrinks, field stays visible), dragging the sheets down to close, "Pay with UPI app" opening a
UPI app (the demo UPI ID is fake, so payment itself fails), the ☰ drawer slide-in, the P / A
buttons and the class menu on the teacher's Attendance page. The new app
icon and white splash only show in an EAS build, not in Expo Go.

**Restarting development:**
1. Start **Docker Desktop**, then `npx supabase start` (if the API does not answer after a Docker
   restart: `npx supabase stop` then `npx supabase start`).
2. `npx supabase db reset` refreshes the demo data (dates are relative to the day of the reset).
3. Check `.env.local` still has this PC's Wi-Fi IP (`ipconfig`), then `npx expo start`; on the
   phone, Expo Go → `exp://<that IP>:8081`.
4. Demo logins (code `123456`): parent `9000000021` (Arjun 5-A + Divya 10-A), admin `9000000001`
   (web only), teachers `9000000011` (class teacher 5-A), `9000000012` (class teacher 10-A).
   5-A and 10-A have 18 students each. See the README.

## Progress

| Phase | Status |
| --- | --- |
| 0. Groundwork (school approval, logo, data) | Partly done: logo received; written approval and real class/student data not yet |
| 1. Foundation | ✅ Done |
| 2. Parent features | ✅ Done |
| 3. Teacher tools | 🔄 3.1–3.3 and 3.4a done; 3.4b next |
| 4. Admin panel + push | ⬜ Not started |
| 5. Pilot and release | ⬜ Not started |
| 6. Phase 2 features | 🔄 Fees (parent side) and Leave requests done early, at the developer's request |

## Steps

✅ done · 🔄 in progress · ⬜ not started

### Phase 1 – Foundation

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 1.1 Project setup | ✅ | `0fc98ef` | Expo SDK 58, TypeScript strict, Expo Router |
| 1.2 Theme and shared components | ✅ | `1faaad2`, `0dc03a5` | Colours from the logo; app icons and splash from the logo |
| 1.3 Database schema and security | ✅ | `61e722c` | 15 tables, RLS on all, 5 private buckets, demo data, RLS tests |
| 1.4 Phone OTP login and routing | ✅ | `7c7fa1f`, `73870db` | Registered numbers only; 10-digit numbers only |

### Phase 2 – Parent features

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 2.1 Parent home and child switcher | ✅ | `50970a5` | Bottom tabs; switcher remembers the last child. Home trimmed: attendance, fees due (overdue or due within 30 days, with Pay), then up to 2 homework due, up to 2 unread notices, the next event, each with its own heading and icon; empty sections hidden |
| 2.2 Notices | ✅ | `238ddac` | Filters Unread (default) · All · General · Class, mark all as read, unread dots, 20 per page, attachments |
| 2.3 Homework | ✅ | `37e0102` | Redesigned as a diary: pick a day from the last week to see homework given that day; attachments |
| 2.4 Calendar and timetable | ✅ | `f3f81e8`, `ad1f998` | Own month grid (no library); timetable image fallback; child switcher on the timetable screen |

### Phase 3 – Teacher tools

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 3.1 Teacher home and attendance marking | ✅ | `71ef538` | Teacher tabs + ☰ menu; Home tasks; register for the last 7 days with a class switcher (all classes taught), P / A buttons, confirm, saved days locked. Migrations `20261112000004` (any teacher of a class marks it) and `20261112000005` (teachers cannot change a saved day). Homework/Notices/Marks tabs are placeholders |
| 3.2 Parent attendance view | ✅ | `d7c773b` | Month and school-year %, coloured month calendar, absences list; demo data has a school year of attendance |
| 3.3 Post homework and notices | ✅ | `6f6ba00` | Homework and Notices tabs with post / edit / delete; one attachment (file, camera or photo, 5 MB); notices only to classes the teacher teaches (school-wide stays with the office); forms open from class tiles and the class sheet; checked on a phone |
| 3.4a Marks entry and approval | ✅ | `ba7ff9c` | Marks tab with status per exam and subject; marks sheet (out of, halves, AB, remarks for Nursery–UKG, draft / send for approval); class teacher approves or sends back with a note; exam published to parents when every subject is approved. Migration `20261112000007` (mark_submissions, submit_marks, decide_marks, marks locked while waiting or approved), 20 database tests |
| 3.4b Grading and parent results | ⬜ | | grading.ts with the A1–E scale; parent Results screen |

### Phase 4 – Admin panel and push notifications

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 4.1 Web admin panel | ⬜ | | |
| 4.2 CSV bulk import | ⬜ | | |
| 4.3 Push notifications | ⬜ | | `push_tokens` table already exists; needs an EAS development build |

### Phase 5 – Pilot and store release

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 5.1 Polish and accessibility pass | ⬜ | | |
| 5.2 Build configuration | ⬜ | | App name, bundle id and icons already set |
| 5.3 Store listing and privacy | ⬜ | | |

### Phase 6 – Phase 2 features

| Step | | Commit | Notes |
| --- | --- | --- | --- |
| 6.1 Fees | 🔄 | `57dccef` | Parent side done: dues by term, status, payments, in-app receipts. Admin entry (set fees, record payments, defaulters, CSV) and PDF receipts wait for the admin panel (4.1) |
| 6.2 Gallery | ⬜ | | |
| 6.3 Leave requests | ✅ | `c19b827` | Done early at the developer's request. Push notification on decision waits for 4.3 |
| 6.4 Parent–teacher messages | ⬜ | | |
| 6.5 Alumni corner | ⬜ | | Planned in [alumni-plan.md](alumni-plan.md): alumni as a membership (not a login type), request-access + year-end enrolment, directory with privacy, parents keep read-only history of passed-out children. Not started |
| 6.6 Transport info | ⬜ | | |

## Decisions that differ from the plan

| Decision | Why | When |
| --- | --- | --- |
| Students have no login of their own; they use a parent's login and the child switcher | One phone number can only belong to one login, and students usually share a parent's phone | 2026-11-11 |
| Routes are `app/parent` and `app/teacher`, not `(parent)` / `(teacher)` | Route groups made both home screens map to `/`, which Expo Router rejects | 2026-11-11 |
| Self sign-up is off; the office registers every phone number first | Only school families and staff should be able to log in | 2026-11-11 |
| The admin panel opens on the web only; on a phone, admins see a message to use the website | Plan said "admin (web)"; keeps the phone app simple | 2026-11-11 |
| Parents see marks and report cards only after the exam is published (`exams.published_at`) | Stops parents seeing half-entered marks | 2026-11-11 |
| Teachers post notices only to their own classes; school-wide notices are admin only | Keeps school-wide announcements with the office | 2026-11-11 |
| Login accepts exactly a 10-digit mobile number; +91 is a fixed prefix | Requested by the developer | 2026-11-11 |
| Added `push_tokens` table, `marks.remarks` and `classes.timetable_image_url` in the first migration | Plan would otherwise need follow-up migrations for these | 2026-11-11 |
| New `timetables` storage bucket (migration `20261112000001`) | The plan's timetable image had no bucket | 2026-11-12 |
| Own month calendar instead of a library | Libraries were heavy or not updated since March 2026; the grid is also reused for attendance | 2026-11-12 |
| Homework tab is a diary: a week strip (7 days that fit the screen, today on the right, dots on days with homework) for today and the 6 days before; each shows the homework **given** that day (with its due date). No future dates, nothing older than a week. Replaces the plan's due-date groups and subject filter | Requested by the developer (2026-11-12); matches how parents check the school diary | 2026-11-12 |
| Notice read/unread state is kept on each phone, not in the database | As the plan specified ("track read state locally") | 2026-11-11 |
| Notices, homework and events open in a sheet that slides up from the bottom (Home, Notices and Homework tabs), not a separate screen; the full notice/homework screens stay for direct links | Quicker to read and dismiss; developer's request | 2026-11-12 |
| Notices open on **Unread** by default, with "Mark all as read" (marks everything posted until that moment) and an "all caught up" state; school-wide notices are labelled **General** | Works as an inbox; developer's request | 2026-11-12 |
| The child switcher lives in the header in place of the page name (initials, name ▾, class), on every tab and the Timetable; the tab bar shows which page is open | One consistent place to change child instead of a dropdown in every page body | 2026-11-12 |
| Minimal visual redesign: white background, light grey cards with hairline borders (no shadows), grey section labels, blue only for actions; gold kept for the logo/splash only | The cream + grey + tinted cards + gold mix looked busy; developer chose "clean white" | 2026-11-12 |
| Bottom tabs are Home, Calendar, Fees (coming soon), Homework, Notices; the ☰ button (top left) opens a navigation drawer sliding in from the left (75% wide, max 300px): school logo and name, the parent (tap for profile), all 8 features (current page highlighted), and sign out | Developer's requested layout; after trying a centred card, the developer preferred a side drawer; Material-style drawer items with a slide-in, built with Paper (no drawer library) | 2026-11-12 |
| Fees built before Phase 3/4, parent side only; fees are entered via demo data or Supabase Studio until the admin panel exists | Developer asked for the Fees tab next | 2026-11-12 |
| Fee items are per class, academic year, term and type (tuition, transport, books, exam, other); an item can apply to one student only (e.g. transport) | Real school bills have several heads; per-student items cover bus users | 2026-11-12 |
| Receipts are an in-app screen for now; PDF download comes with the admin panel | No real payments are recorded until admins can enter them | 2026-11-12 |
| "Pay now" by UPI link, no payment gateway: parent pays in their UPI app, submits the 12-digit UTR, the office confirms against the bank statement (see docs/fees.md) | No gateway fees or signup; the app cannot see UPI results, so the office verifies | 2026-11-12 |
| The app is always light (white) and ignores the phone's dark mode; the dark colour set was removed | Developer's request; keeps one consistent look with the logo | 2026-11-12 |
| The logo's cream inner field was turned white (blue and gold unchanged) and all icons regenerated; the original is `assets/logo-original.png` | Matches the white app | 2026-11-12 |
| Switching child opens a small menu; one-child families see their child's name and class without ▾ | Old chip row took a quarter of the screen; developer chose the dropdown | 2026-11-12 |

| Teachers mark attendance for today and the 6 days before only | Same week window as the homework diary; developer's choice | 2026-11-12 |
| Any teacher of a class (class teacher or subject teacher) can mark its attendance, not only the class teacher (migration `20261112000004`) | Developer's request: teachers switch between all their classes while marking | 2026-11-12 |
| Teachers mark only Present (P) or Absent (A); there is no Leave button. Leave saved earlier still shows as "On leave" | Developer's request: two clear buttons per student | 2026-11-12 |
| Attendance is locked once saved: teachers cannot change it (migration `20261112000005` removes their update rule; the app shows a saved day read-only). Corrections only by the office/admin. If two teachers mark the same day, the first save wins and the second sees it | Developer's request | 2026-11-12 |
| Attendance % = present ÷ (present + absent); leave, holidays and unmarked days are left out | Leave and missing records should not lower a child's % | 2026-11-12 |
| The school year starts on 1 June (fixed in `src/features/attendance/history.ts`); the year comes from `school.academic_year` | Developer's choice; the school admin will be able to edit the start date later (admin panel) | 2026-11-12 |
| Present is green on the parent calendar (blue on the teacher's P button) | Developer's choice; parents expect green | 2026-11-12 |
| Leave: parents apply for today and future days only (up to 60 ahead); a day already missed is just Absent | Approving past days would have to change saved, locked attendance | 2026-11-12 |
| Approved leave is Absent (counts against the %), not the old Leave status | Developer's choice | 2026-11-12 |
| Only the class teacher (or admin) decides leave and cancels a leave day, one day at a time; cancelling turns a saved Absent into Present (the one change to a saved day allowed from the app) | Developer's choice: disputes like "came to school despite leave" | 2026-11-12 |
| Leave decisions have no push notification yet; parents see the result in the app | Push notifications come in step 4.3 | 2026-11-12 |
| Teacher Home = greeting, "today" checklist that ticks off, class tiles with quick actions | Developer chose this of three directions (checklist / class-first cards / stats) | 2026-11-12 |
| Unsaved attendance is kept while switching tabs and after a failed save, but not if the app is closed | Keeps it simple; the register is quick to redo | 2026-11-12 |
| 15 more demo students each in Class 5-A and 10-A (no parent logins) | A 3-student class was too small to judge the register; developer's choice | 2026-11-12 |
| Step 3.4 split: 3.4a teacher marks entry and approval, 3.4b grading and parent results | Keeps each step reviewable | 2026-11-12 |
| Marks need the class teacher's approval: subject teachers send for approval, the class teacher approves or sends back with a note; a class teacher's own subjects are approved when sent. Approved marks are locked | Plan only had "save all at once"; an approval step catches entry mistakes before parents see them | 2026-11-12 |
| An exam is published to parents automatically once every subject is approved (sets `exams.published_at`) | No admin panel yet to publish by hand | 2026-11-12 |
| Marks may be whole or half numbers; AB marks a student absent; sending needs marks or AB for every student | Matches how the school records marks | 2026-11-12 |

## Libraries added beyond the plan

Each was approved before installing (see `CLAUDE.md`).

| Library | Why |
| --- | --- |
| `expo-clipboard` | Copy the UPI ID, amount and note on the pay screen |
| `expo-splash-screen` | Splash screen with the school logo |
| `@expo/vector-icons` | React Native Paper needs it to show icons |

## Open items

| Item | Needed for | Owner |
| --- | --- | --- |
| School office phone number | "Not registered, call the office" button on the login screen | Developer / school |
| Test on a real Android phone and an iPhone | Every step so far has been checked with tests and the local database, not yet on a device | Developer |
| Written approval from school management (Phase 0) | Before collecting any real student data | Developer / school |
| Real class, teacher and student data | Replacing the demo data (via CSV import, step 4.2) | School office |
| Production Supabase project and SMS provider (MSG91 / Twilio, DLT registration) | Real OTP SMS; local development uses fixed test codes | Developer / school |
| School's merchant UPI ID (demo uses `demo.rbvrr@upi`, not a real account) | UPI "Pay now" on the Fees tab | School |

## Known limitations

- An Android release build fails on this PC at the Hermes bytecode step (`spawn UNKNOWN`). The dev server, Expo Go and EAS cloud builds are not affected.
- If a number is pasted or autofilled with `+91`, the login field keeps only the first 10 digits it sees, which may be the wrong number.
- The app icons were generated from `assets/logo.png` with a one-off script that is not in the repo; regenerate them if the logo changes.
