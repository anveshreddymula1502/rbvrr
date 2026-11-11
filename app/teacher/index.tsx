import { router, Stack } from 'expo-router';
import { Button } from 'react-native-paper';

import { Placeholder } from '@/components/Placeholder';

export default function TeacherHomeScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'RBVRR' }} />
      <Placeholder title="Teacher home">
        <Button mode="outlined" icon="account" onPress={() => router.push('/teacher/profile')}>
          My profile
        </Button>
      </Placeholder>
    </>
  );
}
