import { getItem, setItem } from '@/lib/storage';

// Which notices this phone has opened. Kept on the device only (not in the database),
// so "unread" means "not opened on this phone".

const STORAGE_KEY = 'rbvrr.readNotices';
const MAX_REMEMBERED = 200; // newest first; older ids are forgotten

export async function loadReadIds(): Promise<string[]> {
  try {
    const parsed: unknown = JSON.parse((await getItem(STORAGE_KEY)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function addReadId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids;
  return [id, ...ids].slice(0, MAX_REMEMBERED);
}

export async function saveReadIds(ids: string[]): Promise<void> {
  await setItem(STORAGE_KEY, JSON.stringify(ids));
}
