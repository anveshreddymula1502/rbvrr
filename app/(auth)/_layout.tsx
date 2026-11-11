import { Redirect, Stack } from 'expo-router';
import { useTheme } from 'react-native-paper';

import { LoadingView } from '@/components/LoadingView';
import { useSession } from '@/features/auth/components/AuthProvider';
import { headerOptions } from '@/theme/navigation';

// Once logged in (e.g. right after the OTP is verified), leave the login screens.
export default function AuthLayout() {
  const { colors } = useTheme();
  const { session, isLoading } = useSession();
  if (isLoading) return <LoadingView />;
  if (session) return <Redirect href="/" />;
  return <Stack screenOptions={headerOptions(colors)} />;
}
