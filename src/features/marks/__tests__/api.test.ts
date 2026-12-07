import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchMarksApprovals, fetchMarksTasks } from '../api';
import { decideMarks, MarksIncompleteError, saveMarks, submitMarks } from '../sheetApi';

const from = supabase.from as jest.Mock;
const rpc = jest.fn();
(supabase as unknown as { rpc: jest.Mock }).rpc = rpc;

beforeEach(() => jest.clearAllMocks());

test('fetchMarksTasks: one row per exam and subject, with status and progress, newest first', async () => {
  const subjects = mockQuery({
    data: [
      {
        id: 'm5',
        name: 'Mathematics',
        class: {
          id: 'c5',
          name: 'Class 5',
          section: 'A',
          grade: 5,
          exams: [
            { id: 'ut1', name: 'Unit Test 1', exam_date: '2026-10-13' },
            { id: 'hy', name: 'Half-yearly', exam_date: '2026-11-10' },
          ],
          students: [
            { id: 's1', is_active: true },
            { id: 's2', is_active: true },
            { id: 's3', is_active: false },
          ],
        },
      },
    ],
    error: null,
  });
  const submissions = mockQuery({
    data: [{ exam_id: 'ut1', subject_id: 'm5', status: 'approved', decision_note: null }],
    error: null,
  });
  const marks = mockQuery({
    data: [
      { exam_id: 'ut1', subject_id: 'm5' },
      { exam_id: 'ut1', subject_id: 'm5' },
      { exam_id: 'hy', subject_id: 'm5' },
    ],
    error: null,
  });
  from
    .mockReturnValueOnce(subjects.query)
    .mockReturnValueOnce(submissions.query)
    .mockReturnValueOnce(marks.query);

  const tasks = await fetchMarksTasks('t1');
  expect(subjects.calls).toContainEqual(['eq', ['teacher_id', 't1']]);
  expect(tasks.map((t) => [t.examName, t.className, t.status, t.entered, t.students])).toEqual([
    ['Half-yearly', 'Class 5-A', 'draft', 1, 2],
    ['Unit Test 1', 'Class 5-A', 'approved', 2, 2],
  ]);
});

test('fetchMarksTasks: a teacher without subjects has none', async () => {
  from.mockReturnValueOnce(mockQuery({ data: [], error: null }).query);
  await expect(fetchMarksTasks('t1')).resolves.toEqual([]);
  expect(from).toHaveBeenCalledTimes(1);
});

test('fetchMarksApprovals: waiting marks in the classes the teacher is class teacher of', async () => {
  const q = mockQuery({
    data: [
      {
        exam_id: 'hy',
        subject_id: 'm10',
        submitted_at: '2026-11-12T06:00:00Z',
        exam: { name: 'Half-yearly' },
        subject: {
          name: 'Mathematics',
          teacher: { full_name: 'K. Lakshmi' },
          class: { name: 'Class 10', section: 'A' },
        },
      },
    ],
    error: null,
  });
  from.mockReturnValueOnce(q.query);
  const approvals = await fetchMarksApprovals('t2');
  expect(q.calls).toContainEqual(['eq', ['status', 'submitted']]);
  expect(q.calls).toContainEqual(['eq', ['subject.class.class_teacher_id', 't2']]);
  expect(approvals).toEqual([
    {
      examId: 'hy',
      examName: 'Half-yearly',
      className: 'Class 10-A',
      subjectId: 'm10',
      subjectName: 'Mathematics',
      teacher: 'K. Lakshmi',
      submittedAt: '2026-11-12T06:00:00Z',
    },
  ]);
});

test('saveMarks writes changed rows and deletes emptied ones', async () => {
  const upsert = mockQuery({ data: null, error: null });
  const del = mockQuery({ data: null, error: null });
  from.mockReturnValueOnce(upsert.query).mockReturnValueOnce(del.query);
  await saveMarks(
    'hy',
    'm5',
    [{ studentId: 's1', marks: 20, maxMarks: 25, remarks: null }],
    ['s2'],
    't1',
  );
  expect(upsert.calls[0]).toEqual([
    'upsert',
    [
      [
        {
          exam_id: 'hy',
          subject_id: 'm5',
          student_id: 's1',
          marks_obtained: 20,
          max_marks: 25,
          remarks: null,
          entered_by: 't1',
        },
      ],
      { onConflict: 'exam_id,student_id,subject_id' },
    ],
  ]);
  expect(del.calls).toContainEqual(['in', ['student_id', ['s2']]]);
});

test('submitMarks and decideMarks call the database functions', async () => {
  rpc.mockResolvedValueOnce({ data: 'submitted', error: null });
  await expect(submitMarks('hy', 'm5')).resolves.toBe('submitted');
  expect(rpc).toHaveBeenCalledWith('submit_marks', { p_exam_id: 'hy', p_subject_id: 'm5' });

  rpc.mockResolvedValueOnce({ data: null, error: null });
  await decideMarks('hy', 'm5', false, 'Check roll 2');
  expect(rpc).toHaveBeenCalledWith('decide_marks', {
    p_exam_id: 'hy',
    p_subject_id: 'm5',
    p_approve: false,
    p_note: 'Check roll 2',
  });
});

test('submitMarks explains missing marks', async () => {
  rpc.mockResolvedValueOnce({
    data: null,
    error: { message: 'marks_incomplete: every student needs marks or Absent' },
  });
  await expect(submitMarks('hy', 'm5')).rejects.toBeInstanceOf(MarksIncompleteError);
});
