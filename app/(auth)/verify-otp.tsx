import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { OtpForm } from '@/features/auth/components/OtpForm';

export default function VerifyOtpScreen() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  if (!phone) return <Redirect href="/login" />;
  return (
    <>
      <Stack.Screen options={{ title: '', headerShadowVisible: false }} />
      <OtpForm mobile={phone} />
    </>
  );
}
