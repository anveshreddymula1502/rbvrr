import type { TeachingClass } from '../api';
import { classDetails, classTeacherText } from '../classText';

const base: TeachingClass = {
  id: 'c10',
  name: 'Class 10-A',
  isClassTeacher: false,
  classTeacher: 'P. Ramesh',
  subjects: ['Mathematics'],
};

test('names the class teacher, or You', () => {
  expect(classTeacherText(base)).toBe('Class teacher: P. Ramesh');
  expect(classTeacherText({ ...base, isClassTeacher: true })).toBe('Class teacher: You');
  expect(classTeacherText({ ...base, classTeacher: null })).toBe('No class teacher yet');
});

test('adds what the teacher teaches there', () => {
  expect(classDetails(base)).toBe('Class teacher: P. Ramesh · You teach Mathematics');
  expect(classDetails({ ...base, isClassTeacher: true, subjects: [] })).toBe('Class teacher: You');
});
