import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import { useSession } from '@/features/auth/components/AuthProvider';

import { fetchMarksApprovals, fetchMarksTasks } from './api';
import { entryText, parseEntry, parseMaxMarks, savedMaxMarks, type SavedMark } from './entry';
import { decideMarks, fetchMarksSheet, saveMarks, submitMarks } from './sheetApi';

export function useMarksTasks() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['marks-tasks', teacherId],
    queryFn: () => fetchMarksTasks(teacherId!),
    enabled: !!teacherId,
  });
}

export function useMarksApprovals() {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['marks-approvals', teacherId],
    queryFn: () => fetchMarksApprovals(teacherId!),
    enabled: !!teacherId,
  });
}

export function useMarksSheet(examId: string, subjectId: string) {
  const { session } = useSession();
  const teacherId = session?.user.id;
  return useQuery({
    queryKey: ['marks-sheet', examId, subjectId, teacherId],
    queryFn: () => fetchMarksSheet(examId, subjectId, teacherId!),
    enabled: !!teacherId,
  });
}

function useRefreshMarks() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ['marks-tasks', 'marks-approvals', 'marks-sheet'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
}

export type SaveMarksInput = { rows: SavedMark[]; cleared: string[] };

export function useSaveMarks(examId: string, subjectId: string) {
  const { session } = useSession();
  const refresh = useRefreshMarks();
  return useMutation({
    mutationFn: ({ rows, cleared }: SaveMarksInput) =>
      saveMarks(examId, subjectId, rows, cleared, session!.user.id),
    onSuccess: refresh,
  });
}

// Saves the draft first (if anything changed), then sends it for approval.
export function useSubmitMarks(examId: string, subjectId: string) {
  const { session } = useSession();
  const refresh = useRefreshMarks();
  return useMutation({
    mutationFn: async (unsaved: SaveMarksInput | null) => {
      if (unsaved) {
        await saveMarks(examId, subjectId, unsaved.rows, unsaved.cleared, session!.user.id);
      }
      return submitMarks(examId, subjectId);
    },
    onSettled: refresh,
  });
}

export function useDecideMarks(examId: string, subjectId: string) {
  const refresh = useRefreshMarks();
  return useMutation({
    mutationFn: ({ approve, note }: { approve: boolean; note: string }) =>
      decideMarks(examId, subjectId, approve, note),
    onSuccess: refresh,
  });
}

// What the teacher has typed and not saved yet: the box text per student and "Out of".
// Untouched boxes show what was saved.
export function useMarksDraft(saved: SavedMark[], remarksMode: boolean) {
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [maxText, setMaxText] = useState<string | null>(null);
  // Stable, so unchanged rows do not redraw while typing.
  const setText = useCallback(
    (id: string, text: string) => setTexts((t) => ({ ...t, [id]: text })),
    [],
  );
  const savedById = useMemo(() => new Map(saved.map((m) => [m.studentId, m])), [saved]);

  const savedMax = savedMaxMarks(saved);
  const shownMax = maxText ?? String(savedMax);
  const maxMarks = parseMaxMarks(shownMax);
  const textOf = (id: string) => texts[id] ?? entryText(savedById.get(id), remarksMode);
  const entryOf = (id: string) => parseEntry(textOf(id), maxMarks ?? 0, remarksMode);
  const maxChanged = maxText !== null && maxMarks !== savedMax;
  const changedIds = Object.keys(texts).filter(
    (id) => texts[id].trim() !== entryText(savedById.get(id), remarksMode),
  );

  return {
    maxText: shownMax,
    maxMarks, // null while the "Out of" box is not a valid number
    setMaxText,
    textOf,
    entryOf,
    setText,
    hasChanges: changedIds.length > 0 || maxChanged,
    // A new "Out of" applies to every saved row, so they are all written again.
    idsToSave: maxChanged ? [...new Set([...savedById.keys(), ...changedIds])] : changedIds,
    savedIds: [...savedById.keys()],
    clear: () => {
      setTexts({});
      setMaxText(null);
    },
  };
}
