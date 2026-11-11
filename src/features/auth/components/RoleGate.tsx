import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';

import { useHomeRoute } from '../hooks';

type Props = {
  // The route this area lives at, e.g. '/parent'. Anyone whose home is elsewhere is sent there.
  home: string;
  children: ReactNode;
};

export function RoleGate({ home, children }: Props) {
  const route = useHomeRoute();

  if (route.status === 'loading') return <LoadingView />;
  if (route.status === 'error') {
    return <ErrorView message="Could not load your account." onRetry={route.retry} />;
  }
  if (route.href !== home) return <Redirect href={route.href} />;
  return children;
}
