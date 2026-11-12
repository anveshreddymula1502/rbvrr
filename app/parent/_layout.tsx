import { Stack } from 'expo-router';
import { useTheme } from 'react-native-paper';

import { RoleGate } from '@/features/auth/components/RoleGate';
import { ChildProvider } from '@/features/children/components/ChildProvider';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { headerOptions } from '@/theme/navigation';

export default function ParentLayout() {
  const { colors } = useTheme();
  return (
    <RoleGate home="/parent">
      <ChildProvider>
        <Stack screenOptions={headerOptions(colors)}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="notice/[id]" options={{ title: 'Notice' }} />
          <Stack.Screen name="homework/[id]" options={{ title: 'Homework' }} />
          <Stack.Screen name="receipt/[id]" options={{ title: 'Receipt' }} />
          <Stack.Screen name="pay" options={{ title: 'Pay fees' }} />
          <Stack.Screen name="pay-review" options={{ title: 'Review payment' }} />
          <Stack.Screen
            name="attendance"
            options={{ title: 'Attendance', headerTitle: () => <ChildSwitcher /> }}
          />
          <Stack.Screen
            name="timetable"
            options={{ title: 'Timetable', headerTitle: () => <ChildSwitcher /> }}
          />
          <Stack.Screen
            name="leave"
            options={{ title: 'Leave', headerTitle: () => <ChildSwitcher /> }}
          />
          <Stack.Screen name="results" options={{ title: 'Results' }} />
          <Stack.Screen name="profile" options={{ title: 'My profile' }} />
        </Stack>
      </ChildProvider>
    </RoleGate>
  );
}
