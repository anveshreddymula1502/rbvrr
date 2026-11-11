import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { formatRupees } from '@/lib/money';

import type { PaymentClaim } from '../claims';

// UPI payments the parent reported: waiting for the office, or not verified.
export function ClaimNotices({ claims }: { claims: PaymentClaim[] }) {
  const { colors } = useTheme();
  if (claims.length === 0) return null;
  return (
    <>
      {claims.map((c) => {
        const pending = c.status === 'pending';
        const color = pending ? colors.onSurfaceVariant : colors.error;
        return (
          <Panel
            key={c.id}
            style={[styles.row, !pending && { backgroundColor: colors.errorContainer }]}
          >
            <Icon source={pending ? 'clock-outline' : 'alert-circle'} size={22} color={color} />
            <View style={styles.text}>
              <Text variant="titleSmall" style={[styles.bold, !pending && { color }]}>
                {pending
                  ? `${formatRupees(c.amount)} UPI payment submitted`
                  : `${formatRupees(c.amount)} payment could not be verified`}
              </Text>
              <Text variant="bodySmall" style={{ color }}>
                {pending
                  ? `${c.term} · ${format(new Date(c.createdAt), 'd MMM')} · waiting for the school to confirm`
                  : `${c.reviewNote ? `${c.reviewNote} ` : ''}UPI ref ${c.utr}. Please contact the school office.`}
              </Text>
            </View>
          </Panel>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  text: { flex: 1, gap: 2 },
  bold: { fontWeight: '600' },
});
