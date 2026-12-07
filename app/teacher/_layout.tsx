import { Stack } from 'expo-router';
import { useTheme } from 'react-native-paper';

import { RoleGate } from '@/features/auth/components/RoleGate';
import { headerOptions } from '@/theme/navigation';

export default function TeacherLayout() {
  const { colors } = useTheme();
  return (
    <RoleGate home="/teacher">
      <Stack screenOptions={headerOptions(colors)}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="leave" options={{ title: 'Leave requests' }} />
        <Stack.Screen name="homework-form" options={{ title: 'Post homework' }} />
        <Stack.Screen name="notice-form" options={{ title: 'Post notice' }} />
        <Stack.Screen name="marks-sheet" options={{ title: 'Marks' }} />
        <Stack.Screen name="profile" options={{ title: 'My profile' }} />
      </Stack>
    </RoleGate>
  );
}
