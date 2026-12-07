// What a teacher types in the marks box, checked before saving. Pure functions, so they
// are easy to test.

// Saved as the remarks of a student who missed the exam (no marks, not counted as 0).
export const ABSENT = 'Absent';

// Nursery, LKG and UKG (grades -2, -1, 0) get remarks instead of marks.
export function usesRemarks(grade: number) {
  return grade <= 0;
}

export const DEFAULT_MAX_MARKS = 100;

// One student's saved marks row.
export type SavedMark = {
  studentId: string;
  marks: number | null;
  maxMarks: number;
  remarks: string | null;
};

// What the box shows: a number as text, "AB" for absent, or the remarks.
export function entryText(mark: SavedMark | undefined, remarksMode: boolean): string {
  if (!mark) return '';
  if (remarksMode) return mark.remarks ?? '';
  if (mark.marks === null) return mark.remarks === ABSENT ? 'AB' : '';
  return String(mark.marks);
}

export type ParsedEntry =
  | { kind: 'empty' }
  | { kind: 'absent' }
  | { kind: 'marks'; value: number }
  | { kind: 'remarks'; text: string }
  | { kind: 'invalid'; message: string };

// Whole numbers or halves (22.5), from 0 up to the maximum.
const MARKS_PATTERN = /^\d{1,3}(\.5|\.0)?$/;

export function parseEntry(text: string, maxMarks: number, remarksMode: boolean): ParsedEntry {
  const value = text.trim();
  if (value === '') return { kind: 'empty' };
  if (remarksMode) {
    if (value.length > 500) return { kind: 'invalid', message: 'Keep remarks under 500 letters' };
    return { kind: 'remarks', text: value };
  }
  if (value.toUpperCase() === 'AB') return { kind: 'absent' };
  if (!MARKS_PATTERN.test(value)) return { kind: 'invalid', message: 'Whole marks or halves only' };
  const marks = Number(value);
  if (marks > maxMarks) return { kind: 'invalid', message: `At most ${maxMarks}` };
  return { kind: 'marks', value: marks };
}

// The "Out of" box: a whole number from 1 to 999.
export function parseMaxMarks(text: string): number | null {
  const value = text.trim();
  if (!/^\d{1,3}$/.test(value)) return null;
  const max = Number(value);
  return max >= 1 ? max : null;
}

// What to save for one student; null when the box is empty (nothing saved, or the
// saved row is deleted).
export function toSavedMark(
  studentId: string,
  entry: ParsedEntry,
  maxMarks: number,
): SavedMark | null {
  switch (entry.kind) {
    case 'absent':
      return { studentId, marks: null, maxMarks, remarks: ABSENT };
    case 'marks':
      return { studentId, marks: entry.value, maxMarks, remarks: null };
    case 'remarks':
      return { studentId, marks: null, maxMarks, remarks: entry.text };
    default:
      return null;
  }
}

// The "Out of" for a subject: what was saved before, else the default.
export function savedMaxMarks(marks: SavedMark[]): number {
  return marks[0]?.maxMarks ?? DEFAULT_MAX_MARKS;
}

// "15 of 18 entered · 1 absent". Absent counts as entered.
export function progressText(entries: ParsedEntry[]): string {
  const entered = entries.filter((e) => e.kind !== 'empty' && e.kind !== 'invalid').length;
  const absent = entries.filter((e) => e.kind === 'absent').length;
  return `${entered} of ${entries.length} entered${absent ? ` · ${absent} absent` : ''}`;
}

// The rows to write and the saved rows to delete, or null if a box is not valid.
export function buildSave(
  ids: string[],
  entryOf: (id: string) => ParsedEntry,
  maxMarks: number,
  savedIds: string[],
): { rows: SavedMark[]; cleared: string[] } | null {
  const rows: SavedMark[] = [];
  const cleared: string[] = [];
  for (const id of ids) {
    const entry = entryOf(id);
    if (entry.kind === 'invalid') return null;
    const row = toSavedMark(id, entry, maxMarks);
    if (row) rows.push(row);
    else if (savedIds.includes(id)) cleared.push(id);
  }
  return { rows, cleared };
}
