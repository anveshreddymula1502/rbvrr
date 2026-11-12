import { Button, Dialog, HelperText, Portal, Text, useTheme } from 'react-native-paper';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onDismiss: () => void;
  busy?: boolean;
  error?: string | null;
  danger?: boolean; // red confirm button, e.g. Delete
};

// "Are you sure?" before something that cannot be undone.
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onDismiss,
  busy = false,
  error,
  danger = false,
}: Props) {
  const { colors } = useTheme();
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">{message}</Text>
          {error ? <HelperText type="error">{error}</HelperText> : null}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} disabled={busy}>
            Cancel
          </Button>
          <Button
            onPress={onConfirm}
            loading={busy}
            disabled={busy}
            mode={danger ? 'contained' : 'text'}
            buttonColor={danger ? colors.error : undefined}
            accessibilityLabel={`Yes, ${confirmLabel}`}
          >
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
