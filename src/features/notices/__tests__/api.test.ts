import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchNotice, fetchNotices, getNoticeAttachmentUrl } from '../api';

const classNotice = {
  id: 'n1',
  title: 'Science project',
  body: 'Bring a model',
  created_at: '2026-11-10T09:00:00Z',
  attachment_url: 'c5/project.pdf',
  audience: 'class',
  class: { name: 'Class 5', section: 'A' },
  author: { full_name: 'K. Lakshmi' },
};
const schoolNotice = {
  ...classNotice,
  id: 'n2',
  audience: 'all',
  class: null,
  attachment_url: null,
  author: null,
};

function mockNotices(data: unknown) {
  const q = mockQuery({ data, error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);
  return q;
}

test('maps rows into notices with a readable audience', async () => {
  mockNotices([classNotice, schoolNotice]);
  const [a, b] = await fetchNotices({ classId: 'c5', filter: 'all', page: 0 });
  expect(a).toEqual({
    id: 'n1',
    title: 'Science project',
    body: 'Bring a model',
    createdAt: '2026-11-10T09:00:00Z',
    attachmentPath: 'c5/project.pdf',
    audienceLabel: 'Class 5-A',
    author: 'K. Lakshmi',
  });
  expect(b.audienceLabel).toBe('Whole school');
  expect(b.author).toBeNull();
});

test.each([
  ['all', ['or', ['audience.eq.all,class_id.eq.c5']]],
  ['school', ['eq', ['audience', 'all']]],
  ['class', ['eq', ['class_id', 'c5']]],
] as const)('filter "%s" asks for the right notices', async (filter, expectedCall) => {
  const q = mockNotices([]);
  await fetchNotices({ classId: 'c5', filter, page: 0 });
  expect(q.calls).toContainEqual(expectedCall);
});

test('pages are 20 notices, newest first', async () => {
  const q = mockNotices([]);
  await fetchNotices({ classId: 'c5', filter: 'all', page: 2 });
  expect(q.calls).toContainEqual(['order', ['created_at', { ascending: false }]]);
  expect(q.calls).toContainEqual(['range', [40, 59]]);
});

test('fetchNotice returns null for a notice the parent cannot see', async () => {
  mockNotices(null);
  await expect(fetchNotice('hidden')).resolves.toBeNull();
});

test('attachments open through a 10-minute signed link from the notices bucket', async () => {
  const createSignedUrl = jest
    .fn()
    .mockResolvedValue({ data: { signedUrl: 'https://signed' }, error: null });
  (supabase.storage.from as jest.Mock).mockReturnValue({ createSignedUrl });
  await expect(getNoticeAttachmentUrl('c5/project.pdf')).resolves.toBe('https://signed');
  expect(supabase.storage.from).toHaveBeenCalledWith('notices');
  expect(createSignedUrl).toHaveBeenCalledWith('c5/project.pdf', 600);
});
