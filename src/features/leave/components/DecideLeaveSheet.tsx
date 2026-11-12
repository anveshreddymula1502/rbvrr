import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';

import type { LeaveRequest } from '../api';
import { rangeText } from '../days';
import { useDecideLeave } from '../hooks';

export type Decision = { leave: LeaveRequest; approve: boolean } | null;

// Confirms Approve or Reject, with an optional note the parent will see.
export function DecideLeaveSheet({
  decision,
  onDismiss,
}: {
  decision: Decision;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const decide = useDecideLeave();
  const [note, setNote] = useState('');

  const close = () => {
    setNote('');
    decide.reset();
    onDismiss();
  };

  return (
    <BottomSheet visible={decision !== null} onDismiss={close}>
      {decision ? (
        <>
          <Text variant="titleLarge" style={styles.bold}>
            {decision.approve ? 'Approve leave?' : 'Reject leave?'}
          </Text>
          <Text variant="bodyMedium">
            {decision.leave.studentName} ·{' '}
            {rangeText(decision.leave.fromDate, decision.leave.toDate)}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            {decision.approve
              ? 'On these days the child is marked Absent, and nobody can mark them Present unless you cancel that day.'
              : 'The parent will see that the leave was rejected.'}
          </Text>
          <TextInput
            mode="outlined"
            label="Note for the parent (optional)"
            accessibilityLabel="Note for the parent"
            value={note}
            onChangeText={setNote}
            maxLength={300}
          />
          {decide.isError ? (
            <HelperText type="error">Could not save. Please try again.</HelperText>
          ) : null}
          <View style={styles.buttons}>
            <Button mode="outlined" onPress={close} style={styles.grow}>
              Cancel
            </Button>
            <Button
              mode="contained"
              buttonColor={decision.approve ? undefined : colors.error}
              onPress={() =>
                decide.mutate(
                  { id: decision.leave.id, approve: decision.approve, note },
                  { onSuccess: close },
                )
              }
              loading={decide.isPending}
              disabled={decide.isPending}
              style={styles.grow}
            >
              {decision.approve ? 'Approve' : 'Reject'}
            </Button>
          </View>
        </>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 4 },
  grow: { flex: 1 },
});
