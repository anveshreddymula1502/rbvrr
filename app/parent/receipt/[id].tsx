import { useLocalSearchParams } from 'expo-router';

import { ReceiptView } from '@/features/fees/components/ReceiptView';

export default function ReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReceiptView id={id} />;
}
