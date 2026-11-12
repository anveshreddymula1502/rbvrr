import { Button, Dialog, Portal, Text } from 'react-native-paper';

type Props = {
  visible: boolean;
  onDiscard: () => void;
  onDismiss: () => void;
};

// Asked before switching class or day with unsaved attendance.
export function DiscardDialog({ visible, onDiscard, onDismiss }: Props) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Discard changes?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">The attendance you changed has not been saved yet.</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Keep editing</Button>
          <Button onPress={onDiscard}>Discard</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
