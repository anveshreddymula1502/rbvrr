import { Redirect, useLocalSearchParams } from 'expo-router';

import { LoadingView } from '@/components/LoadingView';
import { NoAccess } from '@/features/auth/components/NoAccess';
import { useHomeRoute } from '@/features/auth/hooks';
import type { NoAccessReason } from '@/features/auth/homeRoute';

export default function NoAccessScreen() {
  const { reason } = useLocalSearchParams<{ reason?: NoAccessReason }>();
  const route = useHomeRoute();
  if (route.status === 'loading') return <LoadingView />;
  // Only stay here if this really is where the user belongs.
  if (route.status === 'ready' && !route.href.startsWith('/no-access')) {
    return <Redirect href={route.href} />;
  }
  return <NoAccess reason={reason ?? 'not-registered'} />;
}
