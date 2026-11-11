import { supabase } from '@/lib/supabase';
import { mockQuery } from '@/test/mockQuery';

import { fetchHomework, fetchHomeworkItem, getHomeworkAttachmentUrl } from '../api';

const row = {
  id: 'h1',
  title: 'Fractions worksheet',
  details: 'Exercise 4.2',
  due_date: '2026-11-12',
  attachment_url: 'c5/fractions.pdf',
  created_at: '2026-11-10T09:00:00Z',
  subject: { name: 'Mathematics' },
  author: { full_name: 'K. Lakshmi' },
};

test('fetchHomework returns the class’s homework posted since a moment, oldest first', async () => {
  const q = mockQuery({ data: [row], error: null });
  (supabase.from as jest.Mock).mockReturnValue(q.query);

  const items = await fetchHomework('c5', '2026-11-05T00:00:00.000Z');

  expect(supabase.from).toHaveBeenCalledWith('homework');
  expect(q.calls).toContainEqual(['eq', ['class_id', 'c5']]);
  expect(q.calls).toContainEqual(['gte', ['created_at', '2026-11-05T00:00:00.000Z']]);
  expect(q.calls).toContainEqual(['order', ['created_at']]);
  expect(items).toEqual([
    {
      id: 'h1',
      title: 'Fractions worksheet',
      details: 'Exercise 4.2',
      dueDate: '2026-11-12',
      subject: 'Mathematics',
      attachmentPath: 'c5/fractions.pdf',
      author: 'K. Lakshmi',
      createdAt: '2026-11-10T09:00:00Z',
    },
  ]);
});

test('fetchHomeworkItem returns null for homework the parent cannot see', async () => {
  (supabase.from as jest.Mock).mockReturnValue(mockQuery({ data: null, error: null }).query);
  await expect(fetchHomeworkItem('other-class')).resolves.toBeNull();
});

test('errors are passed on so the screen can offer a retry', async () => {
  (supabase.from as jest.Mock).mockReturnValue(
    mockQuery({ data: null, error: new Error('offline') }).query,
  );
  await expect(fetchHomework('c5', '2026-11-05T00:00:00.000Z')).rejects.toThrow('offline');
});

test('attachments come from the homework bucket', async () => {
  const createSignedUrl = jest
    .fn()
    .mockResolvedValue({ data: { signedUrl: 'https://signed' }, error: null });
  (supabase.storage.from as jest.Mock).mockReturnValue({ createSignedUrl });
  await expect(getHomeworkAttachmentUrl('c5/fractions.pdf')).resolves.toBe('https://signed');
  expect(supabase.storage.from).toHaveBeenCalledWith('homework');
});
