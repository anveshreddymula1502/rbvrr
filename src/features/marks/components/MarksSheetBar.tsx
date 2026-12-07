import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Icon, Text, useTheme } from 'react-native-paper';

import type { MarksStatus } from '../api';

export type SheetMode = 'edit' | 'review' | 'view';

// Why the marks cannot be changed ('view' mode).
function lockedText(status: MarksStatus) {
  if (status === 'submitted') {
    return "Waiting for the class teacher's approval. They can send the marks back to you.";
  }
  if (status === 'approved') return 'Approved and locked. Ask the school office to correct marks.';
  return 'Only the subject teacher can enter these marks.';
}

type Props = {
  mode: SheetMode;
  progress: string; // e.g. "15 of 18 entered · 1 absent"
  status: MarksStatus;
  hasChanges: boolean;
  complete: boolean; // every student has marks, AB or remarks
  busy: boolean;
  error: string | null;
  onSave: () => void;
  onSend: () => void;
  onApprove: () => void;
  onSendBack: () => void;
};

// Stays at the bottom of the marks sheet: progress, then Save / Send for approval for
// the subject teacher, Send back / Approve for the class teacher, or why it is locked.
export function MarksSheetBar({
  mode,
  progress,
  status,
  hasChanges,
  complete,
  busy,
  error,
  onSave,
  onSend,
  onApprove,
  onSendBack,
}: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.outlineVariant },
      ]}
    >
      <Text variant="titleSmall" style={styles.bold} accessibilityLiveRegion="polite">
        {progress}
      </Text>
      {error ? (
        <HelperText type="error" padding="none">
          {error}
        </HelperText>
      ) : null}

      {mode === 'edit' ? (
        <>
          {!complete ? (
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
              Every student needs marks or AB before you can send them.
            </Text>
          ) : null}
          <View style={styles.buttons}>
            <Button
              mode="outlined"
              onPress={onSave}
              disabled={busy || !hasChanges}
              style={styles.grow}
            >
              Save draft
            </Button>
            <Button
              mode="contained"
              onPress={onSend}
              disabled={busy || !complete}
              loading={busy}
              style={styles.grow}
            >
              Send for approval
            </Button>
          </View>
        </>
      ) : mode === 'review' ? (
        <View style={styles.buttons}>
          <Button mode="outlined" onPress={onSendBack} disabled={busy} style={styles.grow}>
            Send back
          </Button>
          <Button
            mode="contained"
            onPress={onApprove}
            disabled={busy}
            loading={busy}
            style={styles.grow}
          >
            Approve
          </Button>
        </View>
      ) : (
        <View style={styles.locked}>
          <Icon source="lock-outline" size={16} color={colors.onSurfaceVariant} />
          <Text variant="bodySmall" style={[styles.grow, { color: colors.onSurfaceVariant }]}>
            {lockedText(status)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bold: { fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: 12 },
  grow: { flex: 1 },
  locked: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
