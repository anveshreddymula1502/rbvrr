import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';

import { countsText, type Counts } from '../marking';

type Props = {
  visible: boolean;
  title: string; // e.g. "Class 5-A · Thu, 12 Nov"
  counts: Counts;
  absent: string[]; // names
  onLeave: string[];
  onConfirm: () => void;
  onDismiss: () => void;
};

// A last look before saving: the totals and who is absent or on leave.
export function ConfirmSaveSheet({
  visible,
  title,
  counts,
  absent,
  onLeave,
  onConfirm,
  onDismiss,
}: Props) {
  const { colors } = useTheme();
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <Text variant="titleLarge" style={styles.bold}>
        Save attendance?
      </Text>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        {title}
      </Text>
      <Text variant="titleMedium">{countsText(counts)}</Text>
      {absent.length > 0 ? (
        <Text variant="bodyMedium">
          <Text style={[styles.bold, { color: colors.error }]}>Absent: </Text>
          {absent.join(', ')}
        </Text>
      ) : null}
      {onLeave.length > 0 ? (
        <Text variant="bodyMedium">
          <Text style={styles.bold}>On leave: </Text>
          {onLeave.join(', ')}
        </Text>
      ) : null}
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
        Once saved, this attendance cannot be changed.
      </Text>
      <View style={styles.buttons}>
        <Button mode="outlined" onPress={onDismiss} style={styles.grow}>
          Cancel
        </Button>
        <Button mode="contained" onPress={onConfirm} style={styles.grow}>
          Save
        </Button>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  grow: { flex: 1 },
});
