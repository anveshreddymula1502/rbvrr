import { format } from 'date-fns';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { FEE_TYPE_LABELS } from '../api';
import type { FeeLine, TermSummary } from '../statement';

const shortDate = (date: string) => format(parseDate(date), 'd MMM');

// What to say on the right of a term or fee line: paid, what is left, or when it is due.
function standing(item: { balance: number; status: string; nextDueDate?: string | null }) {
  if (item.status === 'paid') return 'Paid';
  if (item.status === 'due' && item.nextDueDate) return `Due ${shortDate(item.nextDueDate)}`;
  return `${formatRupees(item.balance)} pending`;
}

function lineStanding(line: FeeLine) {
  return standing({ ...line, nextDueDate: line.dueDate });
}

// One row per term; tap a term to see what it is made of.
export function TermList({
  terms,
  pendingTerms = [],
}: {
  terms: TermSummary[];
  pendingTerms?: string[]; // terms with a UPI payment waiting for the office
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState<string | null>(null);

  const colorFor = (status: string) =>
    status === 'paid'
      ? colors.primary
      : status === 'overdue'
        ? colors.error
        : colors.onSurfaceVariant;

  return (
    <Panel style={styles.panel}>
      {terms.map((t, i) => {
        const expanded = open === t.term;
        const waiting = t.status !== 'paid' && pendingTerms.includes(t.term);
        const right = waiting ? 'Payment submitted' : standing(t);
        return (
          <Fragment key={t.term}>
            {i > 0 ? <Divider /> : null}
            <Pressable
              onPress={() => setOpen(expanded ? null : t.term)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${t.term}, ${formatRupees(t.total)}, ${right}`}
              style={styles.row}
            >
              <View style={styles.grow}>
                <Text variant="titleSmall" style={styles.bold}>
                  {t.term}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                  {formatRupees(t.total)}
                </Text>
              </View>
              {t.status === 'paid' ? (
                <Icon source="check" size={18} color={colors.primary} />
              ) : null}
              {waiting ? (
                <Icon source="clock-outline" size={18} color={colors.onSurfaceVariant} />
              ) : null}
              <Text
                variant="bodyMedium"
                style={{ color: waiting ? colors.onSurfaceVariant : colorFor(t.status) }}
              >
                {right}
              </Text>
              <Icon
                source={expanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
            {expanded ? (
              <View style={styles.details}>
                {t.lines.map((line) => (
                  <View key={line.id} style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.grow}>
                      {FEE_TYPE_LABELS[line.type]} · {formatRupees(line.amount)}
                    </Text>
                    <Text variant="bodySmall" style={{ color: colorFor(line.status) }}>
                      {lineStanding(line)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Fragment>
        );
      })}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  grow: { flex: 1 },
  bold: { fontWeight: '600' },
  details: { gap: 6, paddingBottom: 12 },
  detailRow: { flexDirection: 'row', gap: 8 },
});
