import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { getItem, setItem } from '@/lib/storage';

// Which notices and homework this phone has opened. Kept on the device only (not in
// the database), so "unread" means "not opened on this phone".
//
// Two parts: the items opened one by one, and a "read until" moment set by
// "Mark all as read" — everything posted up to then counts as read, even items
// that were never loaded.

export type ReadKind = 'notices' | 'homework';

const STORAGE_KEYS: Record<ReadKind, string> = {
  notices: 'rbvrr.readNotices',
  homework: 'rbvrr.readHomework',
};
const MAX_REMEMBERED = 200; // newest first; older ids are forgotten

export type ReadState = {
  ids: string[];
  readUntil: string | null; // ISO timestamp
};

export type ReadItem = { id: string; createdAt: string };

export const EMPTY_READ_STATE: ReadState = { ids: [], readUntil: null };

export async function loadReadState(kind: ReadKind): Promise<ReadState> {
  try {
    const parsed: unknown = JSON.parse((await getItem(STORAGE_KEYS[kind])) ?? 'null');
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

export async function saveReadState(kind: ReadKind, state: ReadState): Promise<void> {
  await setItem(STORAGE_KEYS[kind], JSON.stringify(state));
}

export function addReadId(state: ReadState, id: string): ReadState {
  if (state.ids.includes(id)) return state;
  return { ...state, ids: [id, ...state.ids].slice(0, MAX_REMEMBERED) };
}

export function markAllReadAt(state: ReadState, now: Date): ReadState {
  return { ...state, readUntil: now.toISOString() };
}

export function isItemRead(state: ReadState, item: ReadItem) {
  return (
    state.ids.includes(item.id) || (state.readUntil !== null && item.createdAt <= state.readUntil)
  );
}

// The saved read state for notices or homework, shared by every screen through the
// query cache, so a dot disappears everywhere as soon as an item is opened.
export function useReadState(kind: ReadKind) {
  const queryClient = useQueryClient();
  const queryKey = ['read-state', kind];
  const { data: state = EMPTY_READ_STATE, isPending } = useQuery({
    queryKey,
    queryFn: () => loadReadState(kind),
    staleTime: Infinity,
  });

  const update = useCallback(
    (change: (current: ReadState) => ReadState) => {
      const key = ['read-state', kind];
      const current = queryClient.getQueryData<ReadState>(key) ?? EMPTY_READ_STATE;
      const next = change(current);
      if (next === current) return;
      queryClient.setQueryData(key, next);
      saveReadState(kind, next);
    },
    [queryClient, kind],
  );

  const markRead = useCallback((id: string) => update((s) => addReadId(s, id)), [update]);
  const markAllRead = useCallback(() => update((s) => markAllReadAt(s, new Date())), [update]);

  return {
    // Until the saved state loads we cannot tell read from unread.
    loaded: !isPending,
    isRead: (item: ReadItem) => isItemRead(state, item),
    markRead,
    markAllRead,
  };
}
