import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AppProviders } from '@/components/AppProviders';
import { useSession } from '@/features/auth/components/AuthProvider';

// Keep the logo splash up until we know whether someone is logged in.
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoading } = useSession();

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
