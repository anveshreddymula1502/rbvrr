import { Stack } from 'expo-router';

import { RoleGate } from '@/features/auth/components/RoleGate';
import { ChildProvider } from '@/features/children/components/ChildProvider';

export default function ParentLayout() {
  return (
    <RoleGate home="/parent">
      <ChildProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="notice/[id]" options={{ title: 'Notice' }} />
          <Stack.Screen name="homework/[id]" options={{ title: 'Homework' }} />
          <Stack.Screen name="attendance" options={{ title: 'Attendance' }} />
          <Stack.Screen name="timetable" options={{ title: 'Timetable' }} />
          <Stack.Screen name="results" options={{ title: 'Results' }} />
          <Stack.Screen name="profile" options={{ title: 'My profile' }} />
        </Stack>
      </ChildProvider>
    </RoleGate>
  );
}
