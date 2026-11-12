import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Button, Dialog, HelperText, Portal, Text, TextInput } from 'react-native-paper';

import { rangeText } from '../days';
import { useCancelLeaveDay } from '../hooks';

export type CancelTarget = { requestId: string; studentName: string; date: string } | null;

// Class teacher only: the child came to school on a leave day. Cancels that one day;
// a day already saved as Absent becomes Present.
export function CancelLeaveDialog({
  target,
  onDismiss,
}: {
  target: CancelTarget;
  onDismiss: () => void;
}) {
  const cancel = useCancelLeaveDay();
  const [note, setNote] = useState('');
  const close = () => {
    setNote('');
    cancel.reset();
    onDismiss();
  };

  return (
    <Portal>
      <Dialog visible={target !== null} onDismiss={close}>
        <Dialog.Title>Cancel leave for this day?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            {target
              ? `${target.studentName} came to school on ${rangeText(target.date, target.date)}. `
              : ''}
            They will be marked Present. Other days of the leave stay as they are.
          </Text>
          <TextInput
            mode="outlined"
            label="Note (optional)"
            accessibilityLabel="Note"
            value={note}
            onChangeText={setNote}
            maxLength={300}
            style={styles.note}
          />
          {cancel.isError ? (
            <HelperText type="error">Could not cancel. Please try again.</HelperText>
          ) : null}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={close}>Keep leave</Button>
          <Button
            onPress={() =>
              target &&
              cancel.mutate({ id: target.requestId, date: target.date, note }, { onSuccess: close })
            }
            loading={cancel.isPending}
            disabled={cancel.isPending}
          >
            Cancel leave
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 12 },
});
