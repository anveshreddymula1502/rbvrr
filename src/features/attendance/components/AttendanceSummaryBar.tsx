import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, useTheme } from 'react-native-paper';

import { countsText, type Counts } from '../marking';

type Props = {
  counts: Counts;
  state: 'not-marked' | 'saved' | 'changed';
  saving: boolean;
  failed: boolean;
  canSave: boolean;
  onMarkAllPresent: () => void;
  onSave: () => void;
};

const STATE_TEXT = {
  'not-marked': 'Not marked yet',
  saved: 'Saved',
  changed: 'Unsaved changes',
};

// Stays at the bottom of the register: counts, whether the day is saved, and the buttons.
export function AttendanceSummaryBar({
  counts,
  state,
  saving,
  failed,
  canSave,
  onMarkAllPresent,
  onSave,
}: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.outlineVariant },
      ]}
    >
      <View style={styles.line}>
        <Text variant="titleSmall" style={styles.counts} accessibilityLiveRegion="polite">
          {countsText(counts)}
        </Text>
        <Text
          variant="labelMedium"
          style={{ color: state === 'changed' ? colors.primary : colors.onSurfaceVariant }}
        >
          {STATE_TEXT[state]}
        </Text>
      </View>
      {failed ? (
        <HelperText type="error" padding="none">
          Could not save. Your changes are kept; check the connection and try again.
        </HelperText>
      ) : null}
      <View style={styles.line}>
        <Button mode="outlined" onPress={onMarkAllPresent} disabled={saving} style={styles.grow}>
          All present
        </Button>
        <Button
          mode="contained"
          onPress={onSave}
          loading={saving}
          disabled={saving || !canSave}
          style={styles.grow}
        >
          {saving ? 'Saving…' : failed ? 'Try again' : 'Save'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 8,
  },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  counts: { fontWeight: '600' },
  grow: { flex: 1 },
});
