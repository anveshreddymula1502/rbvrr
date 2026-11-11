import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { FeeStatus } from '../statement';

const LABELS: Record<FeeStatus, string> = {
  paid: 'Paid',
  partial: 'Part paid',
  due: 'Due',
  overdue: 'Overdue',
};

// A small coloured label showing where a fee item stands.
export function StatusPill({ status }: { status: FeeStatus }) {
  const { colors } = useTheme();
  const look = {
    paid: { bg: colors.primaryContainer, fg: colors.primary },
    partial: { bg: colors.surfaceVariant, fg: colors.onSurfaceVariant },
    due: { bg: colors.surfaceVariant, fg: colors.onSurfaceVariant },
    overdue: { bg: colors.errorContainer, fg: colors.error },
  }[status];
  return (
    <View style={[styles.pill, { backgroundColor: look.bg }]}>
      <Text variant="labelSmall" style={[styles.text, { color: look.fg }]}>
        {LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-end' },
  text: { fontWeight: '600' },
});
