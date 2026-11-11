# Changelog

- 2026-11-11: Project set up (Expo SDK 58, Expo Router, TypeScript strict, ESLint + Prettier, Jest), placeholder screens for auth, parent, teacher and admin areas.
- 2026-11-11: Database schema (14 tables + push_tokens), Row Level Security rules, private storage buckets, demo seed data, RLS tests and docs/security.md.
- 2026-11-11: Phone OTP login (registered numbers only), role-based routing (parent, teacher, admin on web), not-registered and profile screens with sign out.
- 2026-11-11: School theme from the logo colours (light and dark), logo on the login screen, app icons from the logo, shared components (Screen, EmptyState, ListCard, SectionHeader, AttachmentLink, DateBadge) and a dev components page.
- 2026-11-11: Splash screen with the school logo (expo-splash-screen); stays up until the saved login is checked.
- 2026-11-11: Parent area with bottom tabs (Home, Notices, Homework, Calendar, More), child switcher that remembers the last child, and home summary (today's attendance, homework due today/tomorrow, latest notices, next event). Added @expo/vector-icons so icons show.
- 2026-11-11: Notices for parents: list with All/School/class filters, unread dots (remembered on the phone), 20 per page with infinite scroll and pull to refresh, detail screen with author and attachment (signed link). Demo data: 24 more notices and a PDF attachment.
- 2026-11-11: Homework for parents: grouped by Today/Tomorrow/This week/Later/Earlier (last 30 days), subject filter, detail screen with attachment. Shared FilterChips and getSignedFileUrl now used by notices and homework. Demo homework covers every group and has a PDF.
- 2026-11-12: School calendar (own month grid, dots by event type, selected day and upcoming lists) and timetable (weekday tabs with time, subject, teacher; image fallback). New timetables storage bucket (migration). RLS tests: timetable images, notice tests no longer depend on demo notice counts.
- 2026-11-12: Added docs/STATUS.md to track progress, decisions and open items.
- 2026-11-12: Timetable screen shows the child switcher, so parents can change child without going back to Home.
- 2026-11-12: Notices and Homework tabs also show the child switcher (shared ChildSwitcherBar).
- 2026-11-12: Minimal visual redesign: white background, flat light cards (Panel), grey section labels, neutral date badges, dropdown child switcher, outline tab icons, flat headers, restyled login/OTP, profile, More, detail screens and attachments. Fixed squashed filter chips, truncated timetable day buttons and clipped tab labels. Removed deprecated Supabase 'lock' option.
- 2026-11-12: Parent tabs reordered to Home, Calendar, Fees (coming soon), Homework, Notices; More tab replaced by a ☰ side menu (Attendance, Timetable, Results, My profile, Sign out).
- 2026-11-12: Side menu shows the parent's initials and name (tap for profile) instead of the school name; profile page lists each child's class, admission number, roll number, date of birth and relationship.
- 2026-11-12: Fees (parent side, plan step 6.1 early): fee_items/fee_payments tables with RLS (migration), demo fees, Fees tab with outstanding summary, items by term (Paid/Part paid/Due/Overdue), payment history and in-app receipts. RLS tests for fees.
- 2026-11-12: Simpler Fees page: one 'To pay' card (amount, overdue part or due date), one row per term (tap to see what it includes), compact receipts list.
- 2026-11-12: UPI 'Pay now' on the Fees tab (no gateway): pay screen with UPI app link, copyable UPI ID/amount/note, UTR submission; payment claims table, confirm/reject functions for the office, waiting/rejected states; docs/fees.md. Dummy school UPI ID in demo data.
