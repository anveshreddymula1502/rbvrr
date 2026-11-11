import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { InfoRow } from '@/components/InfoRow';
import { InitialsAvatar } from '@/components/InitialsAvatar';
import { Panel } from '@/components/Panel';
import type { Child } from '@/features/children/api';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS } from '../api';
import type { PayOption } from '../statement';

type Props = {
  child: Child;
  term: string;
  option: PayOption;
  payTo: string;
  reference: string;
};

// The review card before paying: who, what for, how much, to whom.
export function PaymentSummary({ child, term, option, payTo, reference }: Props) {
  const { colors } = useTheme();
  return (
    <Panel style={styles.panel}>
      <View style={styles.child}>
        <InitialsAvatar name={child.fullName} size={36} />
        <View>
          <Text variant="titleSmall" style={styles.bold}>
            {child.fullName}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {child.className} · {term}
          </Text>
        </View>
      </View>

      {option.lines.map((line) => (
        <Fragment key={line.id}>
          <Divider />
          <InfoRow label={FEE_TYPE_LABELS[line.type]} value={formatRupees(line.balance)} />
        </Fragment>
      ))}
      <Divider />
      <View
        style={styles.total}
        accessible
        accessibilityLabel={`Total ${formatRupees(option.amount)}`}
      >
        <Text variant="titleMedium" style={styles.bold}>
          Total
        </Text>
        <Text variant="titleLarge" style={styles.bold}>
          {formatRupees(option.amount)}
        </Text>
      </View>
      <Divider />
      <InfoRow label="Paying to" value={payTo} />
      <InfoRow label="Reference" value={reference} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 4 },
  child: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  bold: { fontWeight: '700' },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
});
