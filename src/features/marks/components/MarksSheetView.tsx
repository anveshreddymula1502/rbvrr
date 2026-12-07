import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Divider } from 'react-native-paper';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useRoster } from '@/features/attendance/hooks';

import { buildSave, progressText, usesRemarks } from '../entry';
import {
  useDecideMarks,
  useMarksDraft,
  useMarksSheet,
  useSaveMarks,
  useSubmitMarks,
} from '../hooks';
import { MarksIncompleteError, type MarksSheet } from '../sheetApi';
import { MarkRow } from './MarkRow';
import { MarksSheetBar, type SheetMode } from './MarksSheetBar';
import { MarksSheetHeader } from './MarksSheetHeader';
import { SendBackDialog } from './SendBackDialog';

function modeOf(sheet: MarksSheet): SheetMode {
  const open = sheet.status === 'draft' || sheet.status === 'returned';
  if (sheet.isSubjectTeacher && open && !sheet.published) return 'edit';
  if (sheet.isClassTeacher && sheet.status === 'submitted') return 'review';
  return 'view';
}

// One exam + subject: the subject teacher enters and sends the marks; the class
// teacher approves them or sends them back. Unsaved marks stay on screen if saving
// fails, and leaving asks first.
export function MarksSheetView({ examId, subjectId }: { examId: string; subjectId: string }) {
  const sheet = useMarksSheet(examId, subjectId);
  const roster = useRoster(sheet.data?.classId ?? null);
  const remarksMode = usesRemarks(sheet.data?.grade ?? 1);
  const draft = useMarksDraft(sheet.data?.marks ?? [], remarksMode);
  const save = useSaveMarks(examId, subjectId);
  const submit = useSubmitMarks(examId, subjectId);
  const decide = useDecideMarks(examId, subjectId);
  const [confirmSend, setConfirmSend] = useState(false);
  const [sendingBack, setSendingBack] = useState(false);
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const [invalid, setInvalid] = useState(false);

  const mode = sheet.data ? modeOf(sheet.data) : 'view';
  const hasChanges = mode === 'edit' && draft.hasChanges;
  usePreventRemove(hasChanges, ({ repeat }) => setLeave(() => repeat));
  // After "Discard": once the changes are gone, carry on leaving (the screen closes).
  useEffect(() => {
    if (leave && !hasChanges) leave();
  }, [leave, hasChanges]);

  if (sheet.isPending || (sheet.data && roster.isPending)) return <LoadingView />;
  if (sheet.isError || roster.isError) {
    return (
      <ErrorView
        message="Could not load the marks."
        onRetry={() => {
          sheet.refetch();
          roster.refetch();
        }}
      />
    );
  }
  if (!sheet.data) return <EmptyState icon="chart-box-outline" message="This exam was removed." />;
  const students = roster.data ?? [];
  if (students.length === 0) {
    return <EmptyState icon="account-group-outline" message="No students in this class yet." />;
  }

  const data = sheet.data;
  const entries = students.map((s) => draft.entryOf(s.id));
  const complete =
    draft.maxMarks !== null && entries.every((e) => e.kind !== 'empty' && e.kind !== 'invalid');
  const unsaved = () =>
    draft.maxMarks === null
      ? null
      : buildSave(draft.idsToSave, draft.entryOf, draft.maxMarks, draft.savedIds);

  const onSave = () => {
    const changes = unsaved();
    setInvalid(changes === null);
    if (changes) save.mutate(changes, { onSuccess: draft.clear });
  };
  const onSend = () => {
    setConfirmSend(false);
    const changes = unsaved();
    setInvalid(changes === null);
    if (changes) submit.mutate(draft.hasChanges ? changes : null, { onSuccess: draft.clear });
  };

  const error = invalid
    ? 'Fix the boxes marked in red first.'
    : submit.error instanceof MarksIncompleteError
      ? submit.error.message
      : save.isError || submit.isError
        ? 'Could not save. Your marks are kept; check the connection and try again.'
        : decide.isError && !sendingBack
          ? 'Could not save the decision. Please try again.'
          : null;

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <FlatList
          data={students}
          extraData={entries}
          keyExtractor={(s) => s.id}
          ItemSeparatorComponent={Divider}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <MarksSheetHeader
              sheet={data}
              remarksMode={remarksMode}
              editable={mode === 'edit'}
              maxText={draft.maxText}
              maxValid={draft.maxMarks !== null}
              onMaxChange={draft.setMaxText}
            />
          }
          renderItem={({ item, index }) => (
            <MarkRow
              student={item}
              text={draft.textOf(item.id)}
              entry={entries[index]}
              remarksMode={remarksMode}
              readOnly={mode !== 'edit' || save.isPending || submit.isPending}
              onChange={draft.setText}
            />
          )}
        />
        <MarksSheetBar
          mode={mode}
          progress={progressText(entries)}
          status={data.status}
          hasChanges={hasChanges}
          complete={complete}
          busy={save.isPending || submit.isPending || decide.isPending}
          error={error}
          onSave={onSave}
          onSend={() => setConfirmSend(true)}
          onApprove={() => decide.mutate({ approve: true, note: '' })}
          onSendBack={() => setSendingBack(true)}
        />
        <ConfirmDialog
          visible={confirmSend}
          title={data.isClassTeacher ? 'Approve your marks?' : 'Send for approval?'}
          message={
            data.isClassTeacher
              ? `You are the class teacher, so your ${data.subjectName} marks are approved and locked at once.`
              : `The class teacher checks the ${data.subjectName} marks. You cannot change them while they wait.`
          }
          confirmLabel={data.isClassTeacher ? 'Approve' : 'Send'}
          onConfirm={onSend}
          onDismiss={() => setConfirmSend(false)}
        />
        <SendBackDialog
          visible={sendingBack}
          subjectName={data.subjectName}
          busy={decide.isPending}
          error={decide.isError ? 'Could not send back. Please try again.' : null}
          onSend={(note) =>
            decide.mutate({ approve: false, note }, { onSuccess: () => setSendingBack(false) })
          }
          onDismiss={() => setSendingBack(false)}
        />
        <ConfirmDialog
          visible={leave !== null && hasChanges}
          title="Discard changes?"
          message="The marks you changed have not been saved yet."
          confirmLabel="Discard"
          danger
          onConfirm={draft.clear}
          onDismiss={() => setLeave(null)}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
