import { getItem, setItem } from '@/lib/storage';

// Which notices this phone has read. Kept on the device only (not in the database),
// so "unread" means "not read on this phone".
//
// Two parts: the notices opened one by one, and a "read until" moment set by
// "Mark all as read" — every notice posted up to then counts as read, even ones
// that were never loaded.

const STORAGE_KEY = 'rbvrr.readNotices';
const MAX_REMEMBERED = 200; // newest first; older ids are forgotten

export type ReadState = {
  ids: string[];
  readUntil: string | null; // ISO timestamp
};

export const EMPTY_READ_STATE: ReadState = { ids: [], readUntil: null };

export async function loadReadState(): Promise<ReadState> {
  try {
    const parsed: unknown = JSON.parse((await getItem(STORAGE_KEY)) ?? 'null');
    // Earlier versions saved just the list of ids.
    if (Array.isArray(parsed)) {
      return { ids: parsed.filter((id) => typeof id === 'string'), readUntil: null };
    }
    if (parsed && typeof parsed === 'object') {
      const { ids, readUntil } = parsed as Partial<ReadState>;
      return {
        ids: Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [],
        readUntil: typeof readUntil === 'string' ? readUntil : null,
      };
    }
  } catch {
    // fall through
  }
  return EMPTY_READ_STATE;
}

export async function saveReadState(state: ReadState): Promise<void> {
  await setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addReadId(state: ReadState, id: string): ReadState {
  if (state.ids.includes(id)) return state;
  return { ...state, ids: [id, ...state.ids].slice(0, MAX_REMEMBERED) };
}

export function markAllReadAt(state: ReadState, now: Date): ReadState {
  return { ...state, readUntil: now.toISOString() };
}

export function isNoticeRead(state: ReadState, notice: { id: string; createdAt: string }) {
  return (
    state.ids.includes(notice.id) ||
    (state.readUntil !== null && notice.createdAt <= state.readUntil)
  );
}
