import { router, Stack } from 'expo-router';
import { Button } from 'react-native-paper';

import { Placeholder } from '@/components/Placeholder';

export default function ParentHomeScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'RBVRR' }} />
      <Placeholder title="Parent home">
        <Button mode="outlined" icon="account" onPress={() => router.push('/parent/profile')}>
          My profile
        </Button>
      </Placeholder>
    </>
  );
}
