import { Redirect, Stack } from 'expo-router';

import { LoadingView } from '@/components/LoadingView';
import { useSession } from '@/features/auth/components/AuthProvider';

// Once logged in (e.g. right after the OTP is verified), leave the login screens.
export default function AuthLayout() {
  const { session, isLoading } = useSession();
  if (isLoading) return <LoadingView />;
  if (session) return <Redirect href="/" />;
  return <Stack />;
}
