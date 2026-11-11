import { format } from 'date-fns';
import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS, type Payment } from '../api';

// Payments made, newest first: date, amount and what it was for. Tap for the receipt.
export function ReceiptList({ payments }: { payments: Payment[] }) {
  const { colors } = useTheme();
  return (
    <Panel style={styles.panel}>
      {payments.map((p, i) => (
        <Fragment key={p.id}>
          {i > 0 ? <Divider /> : null}
          <Pressable
            onPress={() => router.push(`/parent/receipt/${p.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Receipt for ${formatRupees(p.amount)}, paid ${format(parseDate(p.paidOn), 'd MMMM')}`}
            style={styles.row}
          >
            <Text variant="bodyMedium" style={[styles.date, { color: colors.onSurfaceVariant }]}>
              {format(parseDate(p.paidOn), 'd MMM')}
            </Text>
            <View style={styles.grow}>
              <Text variant="titleSmall" style={styles.bold}>
                {formatRupees(p.amount)}
              </Text>
              <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                {p.term} · {FEE_TYPE_LABELS[p.type]}
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        </Fragment>
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  date: { width: 52 },
  grow: { flex: 1 },
  bold: { fontWeight: '600' },
});
