import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Icon, Text, useTheme } from 'react-native-paper';

import { countsText, type Counts } from '../marking';

type Props = {
  counts: Counts;
  state: 'not-marked' | 'changed' | 'locked';
  saving: boolean;
  failed: boolean;
  // Another teacher saved the day first; their attendance is shown instead.
  savedByOther: boolean;
  onMarkAllPresent: () => void;
  onSave: () => void;
};

const STATE_TEXT = {
  'not-marked': 'Not saved yet',
  changed: 'Not saved yet',
  locked: 'Saved',
};

// Stays at the bottom of the register: counts, whether the day is saved, and the
// buttons. A saved day is locked, so the buttons give way to a note.
export function AttendanceSummaryBar({
  counts,
  state,
  saving,
  failed,
  savedByOther,
  onMarkAllPresent,
  onSave,
}: Props) {
  const { colors } = useTheme();
  const locked = state === 'locked';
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
        <View style={styles.state}>
          {locked ? <Icon source="lock" size={16} color={colors.onSurfaceVariant} /> : null}
          <Text variant="labelMedium" style={{ color: colors.onSurfaceVariant }}>
            {STATE_TEXT[state]}
          </Text>
        </View>
      </View>

      {locked ? (
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {savedByOther ? 'Another teacher saved this day first; their attendance is shown. ' : ''}
          Saved attendance cannot be changed. Ask the school office to correct it.
        </Text>
      ) : (
        <>
          {failed ? (
            <HelperText type="error" padding="none">
              Could not save. Your changes are kept; check the connection and try again.
            </HelperText>
          ) : null}
          <View style={styles.line}>
            <Button
              mode="outlined"
              onPress={onMarkAllPresent}
              disabled={saving}
              style={styles.grow}
            >
              All present
            </Button>
            <Button
              mode="contained"
              onPress={onSave}
              loading={saving}
              disabled={saving}
              style={styles.grow}
            >
              {saving ? 'Saving…' : failed ? 'Try again' : 'Save'}
            </Button>
          </View>
        </>
      )}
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
  state: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  counts: { fontWeight: '600' },
  grow: { flex: 1 },
});
