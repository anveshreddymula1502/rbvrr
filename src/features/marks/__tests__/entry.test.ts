import {
  ABSENT,
  buildSave,
  entryText,
  parseEntry,
  parseMaxMarks,
  progressText,
  savedMaxMarks,
  usesRemarks,
  type ParsedEntry,
} from '../entry';

test('Nursery, LKG and UKG use remarks; Class 1 and up use marks', () => {
  expect([-2, -1, 0].map(usesRemarks)).toEqual([true, true, true]);
  expect([1, 10].map(usesRemarks)).toEqual([false, false]);
});

test('marks: whole numbers or halves, from 0 up to the maximum', () => {
  expect(parseEntry('', 25, false)).toEqual({ kind: 'empty' });
  expect(parseEntry(' 0 ', 25, false)).toEqual({ kind: 'marks', value: 0 });
  expect(parseEntry('22.5', 25, false)).toEqual({ kind: 'marks', value: 22.5 });
  expect(parseEntry('25', 25, false)).toEqual({ kind: 'marks', value: 25 });
  expect(parseEntry('26', 25, false)).toEqual({ kind: 'invalid', message: 'At most 25' });
  expect(parseEntry('22.3', 25, false).kind).toBe('invalid');
  expect(parseEntry('-1', 25, false).kind).toBe('invalid');
  expect(parseEntry('abc', 25, false).kind).toBe('invalid');
});

test('AB (any case) means absent', () => {
  expect(parseEntry('ab', 25, false)).toEqual({ kind: 'absent' });
  expect(parseEntry('AB', 25, false)).toEqual({ kind: 'absent' });
});

test('remarks are kept as typed, trimmed, up to 500 letters', () => {
  expect(parseEntry(' Reads well ', 100, true)).toEqual({ kind: 'remarks', text: 'Reads well' });
  expect(parseEntry('x'.repeat(501), 100, true).kind).toBe('invalid');
});

test('"Out of" is a whole number from 1 to 999', () => {
  expect(parseMaxMarks('25')).toBe(25);
  expect(parseMaxMarks('0')).toBeNull();
  expect(parseMaxMarks('')).toBeNull();
  expect(parseMaxMarks('2.5')).toBeNull();
});

test('saved marks show as text: a number, AB, or the remarks', () => {
  const mark = { studentId: 's1', marks: 20, maxMarks: 25, remarks: null };
  expect(entryText(mark, false)).toBe('20');
  expect(entryText({ ...mark, marks: null, remarks: ABSENT }, false)).toBe('AB');
  expect(entryText({ ...mark, marks: null, remarks: 'Good' }, true)).toBe('Good');
  expect(entryText(undefined, false)).toBe('');
});

test('"Out of" comes from saved marks, else 100', () => {
  expect(savedMaxMarks([{ studentId: 's1', marks: 20, maxMarks: 25, remarks: null }])).toBe(25);
  expect(savedMaxMarks([])).toBe(100);
});

test('progress counts absent students as entered', () => {
  expect(progressText([{ kind: 'marks', value: 20 }, { kind: 'absent' }, { kind: 'empty' }])).toBe(
    '2 of 3 entered · 1 absent',
  );
  expect(progressText([{ kind: 'empty' }])).toBe('0 of 1 entered');
});

test('saving writes filled boxes, deletes emptied saved ones, and stops on a bad box', () => {
  const entries: Record<string, ParsedEntry> = {
    s1: parseEntry('20', 25, false),
    s2: parseEntry('AB', 25, false),
    s3: parseEntry('', 25, false),
    s4: parseEntry('', 25, false),
  };
  expect(buildSave(['s1', 's2', 's3', 's4'], (id) => entries[id], 25, ['s3'])).toEqual({
    rows: [
      { studentId: 's1', marks: 20, maxMarks: 25, remarks: null },
      { studentId: 's2', marks: null, maxMarks: 25, remarks: ABSENT },
    ],
    cleared: ['s3'], // s4 was never saved: nothing to delete
  });
  expect(buildSave(['s1'], () => parseEntry('30', 25, false), 25, [])).toBeNull();
});
