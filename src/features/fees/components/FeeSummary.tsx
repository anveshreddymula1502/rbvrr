import { format } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import type { FeeStatement } from '../statement';

const shortDate = (date: string) => format(parseDate(date), 'd MMM');

type Props = {
  statement: FeeStatement;
  // Shown when the parent can pay online now (UPI is set up and nothing is awaiting review).
  onPay?: () => void;
};

// One answer at the top: what to pay and by when (or that everything is paid).
export function FeeSummary({ statement, onPay }: Props) {
  const { colors } = useTheme();
  const { toPay } = statement;

  if (!toPay) {
    return (
      <Panel style={styles.row}>
        <Icon source="check-circle" size={28} color={colors.primary} />
        <Text variant="titleMedium" style={styles.bold}>
          All fees paid
        </Text>
      </Panel>
    );
  }

  const { amount, terms, overdueAmount, overdueSince, dueDate } = toPay;
  return (
    <Panel style={styles.panel}>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        To pay · {terms.join(', ')}
      </Text>
      <Text variant="headlineMedium" style={styles.bold}>
        {formatRupees(amount)}
      </Text>
      {overdueSince ? (
        <View style={styles.row}>
          <Icon source="alert-circle" size={18} color={colors.error} />
          <Text variant="bodyMedium" style={{ color: colors.error }}>
            {overdueAmount < amount ? `${formatRupees(overdueAmount)} overdue` : 'Overdue'} since{' '}
            {shortDate(overdueSince)}
          </Text>
        </View>
      ) : dueDate ? (
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          Due by {shortDate(dueDate)}
        </Text>
      ) : null}
      {onPay ? (
        <Button
          mode="contained"
          icon="cellphone-check"
          onPress={onPay}
          style={styles.pay}
          contentStyle={styles.payContent}
        >
          Pay {formatRupees(amount)}
        </Button>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bold: { fontWeight: '700' },
  pay: { marginTop: 12 },
  payContent: { height: 44 },
});
