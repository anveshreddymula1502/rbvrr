import { useLocalSearchParams } from 'expo-router';

import { PayReviewView } from '@/features/fees/components/PayReviewView';

export default function PayReviewScreen() {
  const { term, option } = useLocalSearchParams<{ term: string; option?: string }>();
  return <PayReviewView term={term} option={option === 'overdue' ? 'overdue' : 'full'} />;
}
