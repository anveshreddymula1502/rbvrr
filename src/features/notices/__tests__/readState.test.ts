import { getItem } from '@/lib/storage';

import { addReadId, loadReadIds } from '../readState';

jest.mock('@/lib/storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

test('addReadId puts the newest first and ignores repeats', () => {
  const once = addReadId(['a'], 'b');
  expect(once).toEqual(['b', 'a']);
  expect(addReadId(once, 'a')).toBe(once);
});

test('addReadId remembers at most 200 notices', () => {
  const many = Array.from({ length: 200 }, (_, i) => `id${i}`);
  const next = addReadId(many, 'new');
  expect(next).toHaveLength(200);
  expect(next[0]).toBe('new');
  expect(next).not.toContain('id199');
});

test('loadReadIds survives missing or damaged saved data', async () => {
  (getItem as jest.Mock).mockResolvedValueOnce(null);
  await expect(loadReadIds()).resolves.toEqual([]);
  (getItem as jest.Mock).mockResolvedValueOnce('not json');
  await expect(loadReadIds()).resolves.toEqual([]);
  (getItem as jest.Mock).mockResolvedValueOnce('["a", 5, "b"]');
  await expect(loadReadIds()).resolves.toEqual(['a', 'b']);
});
