import { format } from 'date-fns';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { SectionHeader } from '@/components/SectionHeader';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS } from '../api';
import type { FeeLine } from '../statement';
import { StatusPill } from './StatusPill';

// One term's fee items: type, due date, amount and status.
export function TermCard({ term, lines }: { term: string; lines: FeeLine[] }) {
  const { colors } = useTheme();
  return (
    <>
      <SectionHeader title={term} />
      <Panel style={styles.panel}>
        {lines.map((line, i) => {
          const due = format(parseDate(line.dueDate), 'd MMM yyyy');
          const detail =
            line.status === 'paid'
              ? `Paid · due ${due}`
              : line.paid > 0
                ? `${formatRupees(line.balance)} left · due ${due}`
                : `Due ${due}`;
          return (
            <Fragment key={line.id}>
              {i > 0 ? <Divider /> : null}
              <View
                style={styles.row}
                accessible
                accessibilityLabel={`${FEE_TYPE_LABELS[line.type]}, ${formatRupees(line.amount)}, ${detail}`}
              >
                <View style={styles.left}>
                  <Text variant="titleSmall" style={styles.bold}>
                    {FEE_TYPE_LABELS[line.type]}
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{
                      color: line.status === 'overdue' ? colors.error : colors.onSurfaceVariant,
                    }}
                  >
                    {detail}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text variant="titleSmall">{formatRupees(line.amount)}</Text>
                  <StatusPill status={line.status} />
                </View>
              </View>
            </Fragment>
          );
        })}
      </Panel>
    </>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  left: { flex: 1, gap: 2 },
  right: { alignItems: 'flex-end', gap: 4 },
  bold: { fontWeight: '600' },
});
