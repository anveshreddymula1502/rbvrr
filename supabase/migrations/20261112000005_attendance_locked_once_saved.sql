-- Attendance is locked once saved: teachers can add a day's attendance but not change
-- it afterwards. Corrections go through the office (admins keep full access through
-- "admins can do everything"). Developer's decision, 2026-11-12.

drop policy "teachers of the class can correct attendance" on public.attendance;
