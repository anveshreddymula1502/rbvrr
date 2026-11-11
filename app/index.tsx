import { Redirect } from 'expo-router';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { useHomeRoute } from '@/features/auth/hooks';

// Sends everyone to the right place: login, or their role's home screen.
export default function Index() {
  const route = useHomeRoute();
  if (route.status === 'loading') return <LoadingView />;
  if (route.status === 'error') {
    return <ErrorView message="Could not load your account." onRetry={route.retry} />;
  }
  return <Redirect href={route.href} />;
}
