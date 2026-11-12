import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useState } from 'react';

import { AppProviders } from '@/components/AppProviders';
import { useSession } from '@/features/auth/components/AuthProvider';
import { IntroScreen } from '@/features/intro/components/IntroScreen';

// Keep the logo splash up until the animated intro is drawn in its place.
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoading } = useSession();
  const [introDone, setIntroDone] = useState(false);
  const hideSplash = useCallback(() => SplashScreen.hide(), []);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  // The app starts underneath the intro (login or the role's home), so it is ready
  // by the time the intro fades out.
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      {introDone ? null : (
        <IntroScreen ready={!isLoading} onShown={hideSplash} onDone={finishIntro} />
      )}
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
