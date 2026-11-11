import { useLocalSearchParams } from 'expo-router';

import { PayAmountView } from '@/features/fees/components/PayAmountView';

export default function PayScreen() {
  const { term } = useLocalSearchParams<{ term: string }>();
  return <PayAmountView term={term} />;
}
