import { useState } from 'react';
import { Button, Dialog, HelperText, Portal, Text, TextInput } from 'react-native-paper';

type Props = {
  visible: boolean;
  subjectName: string;
  busy: boolean;
  error: string | null;
  onSend: (note: string) => void;
  onDismiss: () => void;
};

// The class teacher says what needs fixing; the subject teacher sees the note.
export function SendBackDialog({ visible, subjectName, busy, error, onSend, onDismiss }: Props) {
  const [note, setNote] = useState('');
  const ready = note.trim().length > 0;
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Send {subjectName} back?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            The subject teacher can change the marks and send them again.
          </Text>
          <TextInput
            mode="outlined"
            label="What needs fixing?"
            accessibilityLabel="What needs fixing"
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={300}
            style={{ marginTop: 12 }}
          />
          {error ? <HelperText type="error">{error}</HelperText> : null}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} disabled={busy}>
            Cancel
          </Button>
          <Button onPress={() => onSend(note.trim())} disabled={!ready || busy} loading={busy}>
            Send back
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
