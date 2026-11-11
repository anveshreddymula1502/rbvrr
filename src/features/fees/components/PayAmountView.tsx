import { format } from 'date-fns';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, RadioButton, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { parseDate } from '@/lib/dates';
import { formatRupees } from '@/lib/money';

import { usePayableFees } from '../payable';
import { payOptions, type PayOption } from '../statement';

// Step 1 of paying a term: choose the full balance or only the overdue part.
// When there is no choice to make it goes straight to the review.
export function PayAmountView({ term }: { term: string }) {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const { fees, statement } = usePayableFees(selected);
  const [choice, setChoice] = useState<PayOption['kind']>('full');

  if (fees.isError) return <ErrorView message="Could not load fees." onRetry={fees.refetch} />;
  if (!statement || !fees.school) return <LoadingView />;
  const termSummary = statement.terms.find((t) => t.term === term);
  if (!termSummary || termSummary.balance === 0) {
    return <EmptyState icon="check-circle-outline" message={`Nothing left to pay for ${term}.`} />;
  }
  if (!fees.school.upi_id) {
    return (
      <EmptyState
        icon="wallet-outline"
        message="Online payment is not set up yet. Please pay at the school office."
      />
    );
  }

  const { full, overdue } = payOptions(termSummary);
  if (!overdue) {
    return <Redirect href={{ pathname: '/parent/pay-review', params: { term, option: 'full' } }} />;
  }

  // What stays unpaid if only the overdue part is paid, e.g. "₹500 exam fee".
  const later = full.lines.filter((l) => !overdue.lines.includes(l));
  const laterDue = later[0]?.dueDate;
  const options = [
    { option: full, title: `Full ${term} balance`, note: `Clears everything left for ${term}` },
    {
      option: overdue,
      title: 'Only the overdue part',
      note: laterDue
        ? `${formatRupees(full.amount - overdue.amount)} stays due on ${format(parseDate(laterDue), 'd MMM')}`
        : 'The rest stays due',
    },
  ];

  return (
    <Screen>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        {selected.fullName} · {selected.className} · {term}
      </Text>
      <Text variant="titleLarge" style={styles.heading}>
        How much would you like to pay?
      </Text>

      {options.map(({ option, title, note }) => {
        const chosen = choice === option.kind;
        return (
          <Pressable
            key={option.kind}
            onPress={() => setChoice(option.kind)}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen }}
            accessibilityLabel={`${title}, ${formatRupees(option.amount)}`}
            style={[
              styles.option,
              {
                borderColor: chosen ? colors.primary : colors.outlineVariant,
                backgroundColor: chosen ? colors.primaryContainer : colors.elevation.level1,
              },
            ]}
          >
            <View style={styles.optionText}>
              <Text variant="titleSmall">{title}</Text>
              <Text variant="headlineSmall" style={styles.amount}>
                {formatRupees(option.amount)}
              </Text>
              <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                {note}
              </Text>
            </View>
            <RadioButton.Android
              value={option.kind}
              status={chosen ? 'checked' : 'unchecked'}
              onPress={() => setChoice(option.kind)}
            />
          </Pressable>
        );
      })}

      <Button
        mode="contained"
        onPress={() =>
          router.push({ pathname: '/parent/pay-review', params: { term, option: choice } })
        }
        contentStyle={styles.big}
        style={styles.continue}
      >
        Continue
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontWeight: '600', marginBottom: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  optionText: { flex: 1, gap: 2 },
  amount: { fontWeight: '700' },
  continue: { marginTop: 8 },
  big: { height: 48 },
});
