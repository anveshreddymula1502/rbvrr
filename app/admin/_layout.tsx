import { Stack } from 'expo-router';
import { useTheme } from 'react-native-paper';

import { RoleGate } from '@/features/auth/components/RoleGate';
import { headerOptions } from '@/theme/navigation';

export default function AdminLayout() {
  const { colors } = useTheme();
  return (
    <RoleGate home="/admin">
      <Stack screenOptions={headerOptions(colors)} />
    </RoleGate>
  );
}
