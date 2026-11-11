import { Stack } from 'expo-router';

import { Placeholder } from '@/components/Placeholder';
import { SignOutButton } from '@/features/auth/components/SignOutButton';

export default function AdminDashboardScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'RBVRR admin' }} />
      <Placeholder title="Admin dashboard">
        <SignOutButton />
      </Placeholder>
    </>
  );
}
