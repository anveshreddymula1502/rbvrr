import { Stack } from 'expo-router';

import { ProfileView } from '@/features/auth/components/ProfileView';
import { WhatITeach } from '@/features/teacher-home/components/WhatITeach';

export default function ProfileScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'My profile' }} />
      <ProfileView>
        <WhatITeach />
      </ProfileView>
    </>
  );
}
