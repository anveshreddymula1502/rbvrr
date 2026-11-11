import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

// Placeholder until the Fees feature (plan step 6.1).
export default function FeesScreen() {
  return (
    <Screen>
      <EmptyState
        icon="wallet-outline"
        message="Coming soon: fee dues, payments and receipts for each child."
      />
    </Screen>
  );
}
