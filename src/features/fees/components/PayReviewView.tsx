import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Button, Divider, HelperText, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { formatRupees } from '@/lib/money';
import { buildUpiLink } from '@/lib/upi';

import { useSubmitClaim } from '../hooks';
import { usePayableFees } from '../payable';
import { payOptions, type PayOption } from '../statement';
import { CopyRow } from './CopyRow';
import { PaymentSummary } from './PaymentSummary';
import { UtrForm } from './UtrForm';

type Props = { term: string; option: PayOption['kind'] };

// Step 2: review what is being paid, open the UPI app, then report the UPI reference.
export function PayReviewView({ term, option }: Props) {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const { fees, statement } = usePayableFees(selected);
  const submit = useSubmitClaim(selected, fees.academicYear);
  const [paid, setPaid] = useState(false); // tapped Pay (or said they already paid)
  const [showDetails, setShowDetails] = useState(false);
  const [noUpiApp, setNoUpiApp] = useState(false);

  if (fees.isError) return <ErrorView message="Could not load fees." onRetry={fees.refetch} />;
  if (!statement || !fees.school) return <LoadingView />;
  const termSummary = statement.terms.find((t) => t.term === term);
  const { upi_id: upiId, upi_name: upiName, short_name: schoolName } = fees.school;
  if (!termSummary || termSummary.balance === 0 || !upiId) {
    return <EmptyState icon="check-circle-outline" message={`Nothing to pay for ${term} here.`} />;
  }

  const options = payOptions(termSummary);
  const chosen = option === 'overdue' && options.overdue ? options.overdue : options.full;
  const payTo = upiName ?? schoolName;
  const reference = `${selected.admissionNo} ${term}`;

  const openUpiApp = async () => {
    setNoUpiApp(false);
    setPaid(true);
    try {
      await Linking.openURL(
        buildUpiLink({ upiId, payeeName: payTo, amount: chosen.amount, note: reference }),
      );
    } catch {
      setNoUpiApp(true);
      setShowDetails(true);
    }
  };

  return (
    <Screen>
      <PaymentSummary
        child={selected}
        term={term}
        option={chosen}
        payTo={payTo}
        reference={reference}
      />

      <Button
        mode="contained"
        icon="cellphone-check"
        onPress={openUpiApp}
        contentStyle={styles.big}
      >
        Pay {formatRupees(chosen.amount)} with UPI app
      </Button>
      {noUpiApp ? (
        <HelperText type="info">
          No UPI app opened. Use the details below in any UPI app.
        </HelperText>
      ) : null}

      <Button mode="text" compact onPress={() => setShowDetails(!showDetails)}>
        {showDetails ? 'Hide UPI details' : 'Paying from another phone or app?'}
      </Button>
      {showDetails ? (
        <Panel style={styles.details}>
          <CopyRow label="UPI ID" value={upiId} />
          <Divider />
          <CopyRow label="Amount" value={String(chosen.amount)} />
          <Divider />
          <CopyRow label="Add this note" value={reference} />
        </Panel>
      ) : null}

      {paid ? (
        <>
          <SectionHeader title="Did the payment go through?" />
          <UtrForm
            submitting={submit.isPending}
            error={submit.error}
            onSubmit={(utr) =>
              submit.mutate(
                { term, amount: chosen.amount, utr },
                { onSuccess: () => router.dismissAll() },
              )
            }
          />
        </>
      ) : (
        <Text
          variant="bodyMedium"
          onPress={() => setPaid(true)}
          accessibilityRole="button"
          style={[styles.already, { color: colors.primary }]}
        >
          Already paid? Enter the UPI reference
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { height: 48 },
  details: { paddingVertical: 4 },
  already: { textAlign: 'center', paddingVertical: 8 },
});
