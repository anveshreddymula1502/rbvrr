import { getItem } from '@/lib/storage';

import {
  addReadId,
  EMPTY_READ_STATE,
  isNoticeRead,
  loadReadState,
  markAllReadAt,
} from '../readState';

jest.mock('@/lib/storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

const notice = (id: string, createdAt: string) => ({ id, createdAt });

test('opening a notice marks just that one as read', () => {
  const state = addReadId(EMPTY_READ_STATE, 'a');
  expect(isNoticeRead(state, notice('a', '2026-11-10T10:00:00Z'))).toBe(true);
  expect(isNoticeRead(state, notice('b', '2026-11-10T10:00:00Z'))).toBe(false);
  expect(addReadId(state, 'a')).toBe(state); // no change for repeats
});

test('remembers at most 200 opened notices, newest first', () => {
  let state = EMPTY_READ_STATE;
  for (let i = 0; i < 200; i++) state = addReadId(state, `id${i}`);
  state = addReadId(state, 'new');
  expect(state.ids).toHaveLength(200);
  expect(state.ids[0]).toBe('new');
  expect(state.ids).not.toContain('id0');
});

test('"mark all as read" covers every notice posted until then, loaded or not', () => {
  const state = markAllReadAt(EMPTY_READ_STATE, new Date('2026-11-12T08:00:00Z'));
  expect(isNoticeRead(state, notice('old', '2026-01-01T00:00:00Z'))).toBe(true);
  expect(isNoticeRead(state, notice('same', '2026-11-12T08:00:00.000Z'))).toBe(true);
  expect(isNoticeRead(state, notice('later', '2026-11-12T09:00:00Z'))).toBe(false);
});

test('loads the current format, the older list-only format, or nothing', async () => {
  (getItem as jest.Mock).mockResolvedValueOnce(
    JSON.stringify({ ids: ['a'], readUntil: '2026-11-12T08:00:00.000Z' }),
  );
  await expect(loadReadState()).resolves.toEqual({
    ids: ['a'],
    readUntil: '2026-11-12T08:00:00.000Z',
  });
  (getItem as jest.Mock).mockResolvedValueOnce('["a", 5, "b"]');
  await expect(loadReadState()).resolves.toEqual({ ids: ['a', 'b'], readUntil: null });
  (getItem as jest.Mock).mockResolvedValueOnce(null);
  await expect(loadReadState()).resolves.toEqual(EMPTY_READ_STATE);
  (getItem as jest.Mock).mockResolvedValueOnce('not json');
  await expect(loadReadState()).resolves.toEqual(EMPTY_READ_STATE);
});
