import { router } from 'expo-router';

import { SectionHeader } from '@/components/SectionHeader';

import type { usePayableFees } from '../payable';
import { ClaimNotices } from './ClaimNotices';
import { FeeSummary } from './FeeSummary';

type Props = {
  payable: ReturnType<typeof usePayableFees>;
};

// Fees on the Home screen: what to pay and by when, with the same Pay button as the
// Fees tab (opening the same pay screen). Home decides when to show it.
export function FeesDueCard({ payable }: Props) {
  const { fees, statement, canPayOnline, openPay } = payable;
  if (!statement || !fees.data) return null;
  return (
    <>
      <SectionHeader
        title="Fees due"
        action={{ label: 'See all', onPress: () => router.navigate('/parent/fees') }}
      />
      <ClaimNotices claims={fees.data.claims} />
      <FeeSummary statement={statement} onPay={canPayOnline ? openPay : undefined} withIcon />
    </>
  );
}
