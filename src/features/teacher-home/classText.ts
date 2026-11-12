import type { TeachingClass } from './api';

// "Class teacher: You" / "Class teacher: P. Ramesh" / "No class teacher yet"
export function classTeacherText(c: TeachingClass): string {
  if (c.isClassTeacher) return 'Class teacher: You';
  return c.classTeacher ? `Class teacher: ${c.classTeacher}` : 'No class teacher yet';
}

// "Class teacher: You · You teach Mathematics, Telugu"
export function classDetails(c: TeachingClass): string {
  const parts = [classTeacherText(c)];
  if (c.subjects.length) parts.push(`You teach ${c.subjects.join(', ')}`);
  return parts.join(' · ');
}
