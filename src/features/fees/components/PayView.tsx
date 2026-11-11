import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Button, Divider, HelperText, RadioButton, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { today } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import { buildUpiLink } from '@/lib/upi';

import { useFees, useSubmitClaim } from '../hooks';
import { buildStatement } from '../statement';
import { CopyRow } from './CopyRow';
import { UtrForm } from './UtrForm';

// Pay one term by UPI: open a UPI app (or copy the details), then report the UTR.
export function PayView({ term }: { term: string }) {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const fees = useFees(selected);
  const submit = useSubmitClaim(selected, fees.academicYear);
  const [choice, setChoice] = useState<'full' | 'overdue'>('full');
  const [noUpiApp, setNoUpiApp] = useState(false);

  const termSummary = useMemo(() => {
    if (!fees.data) return null;
    return buildStatement(fees.data.items, fees.data.payments, today()).terms.find(
      (t) => t.term === term,
    );
  }, [fees.data, term]);

  if (fees.isError) return <ErrorView message="Could not load fees." onRetry={fees.refetch} />;
  if (!fees.data || !fees.school) return <LoadingView />;
  if (!termSummary || termSummary.balance === 0) {
    return <EmptyState icon="check-circle-outline" message={`Nothing left to pay for ${term}.`} />;
  }
  const { upi_id: upiId, upi_name: upiName, short_name: schoolName } = fees.school;
  if (!upiId) {
    return (
      <EmptyState
        icon="wallet-outline"
        message="Online payment is not set up yet. Please pay at the school office."
      />
    );
  }

  const overdue = termSummary.lines
    .filter((l) => l.status === 'overdue')
    .reduce((a, l) => a + l.balance, 0);
  const canPayPart = overdue > 0 && overdue < termSummary.balance;
  const amount = canPayPart && choice === 'overdue' ? overdue : termSummary.balance;
  const note = `${selected.admissionNo} ${term}`;

  const openUpiApp = async () => {
    setNoUpiApp(false);
    const link = buildUpiLink({ upiId, payeeName: upiName ?? schoolName, amount, note });
    try {
      await Linking.openURL(link);
    } catch {
      setNoUpiApp(true);
    }
  };

  return (
    <Screen>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        {selected.fullName} · {selected.className} · {term}
      </Text>

      {canPayPart ? (
        <Panel style={styles.choices}>
          <RadioButton.Group
            value={choice}
            onValueChange={(v) => setChoice(v as 'full' | 'overdue')}
          >
            <RadioButton.Item
              label={`Full ${term} balance · ${formatRupees(termSummary.balance)}`}
              value="full"
            />
            <Divider />
            <RadioButton.Item
              label={`Only the overdue part · ${formatRupees(overdue)}`}
              value="overdue"
            />
          </RadioButton.Group>
        </Panel>
      ) : null}

      <Button
        mode="contained"
        icon="cellphone-check"
        onPress={openUpiApp}
        contentStyle={styles.big}
      >
        Pay {formatRupees(amount)} with a UPI app
      </Button>
      {noUpiApp ? (
        <HelperText type="info">
          No UPI app opened. Use the details below in any UPI app instead.
        </HelperText>
      ) : null}

      <SectionHeader title="Or pay to this UPI ID" />
      <Panel style={styles.details}>
        <CopyRow label="UPI ID" value={upiId} />
        <Divider />
        <CopyRow label="Amount" value={String(amount)} />
        <Divider />
        <CopyRow label="Add this note" value={note} />
      </Panel>

      <SectionHeader title="Already paid?" />
      <UtrForm
        submitting={submit.isPending}
        error={submit.error}
        onSubmit={(utr) => submit.mutate({ term, amount, utr }, { onSuccess: () => router.back() })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  choices: { paddingVertical: 0, paddingHorizontal: 0, overflow: 'hidden' },
  big: { height: 48 },
  details: { paddingVertical: 4 },
});
