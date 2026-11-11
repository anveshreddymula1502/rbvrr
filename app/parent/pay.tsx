import { useLocalSearchParams } from 'expo-router';

import { PayView } from '@/features/fees/components/PayView';

export default function PayScreen() {
  const { term } = useLocalSearchParams<{ term: string }>();
  return <PayView term={term} />;
}
