import { Stack } from 'expo-router';

import { ProfileView } from '@/features/auth/components/ProfileView';

export default function ProfileScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'My profile' }} />
      <ProfileView />
    </>
  );
}
