import { Stack } from 'expo-router';

import { RoleGate } from '@/features/auth/components/RoleGate';

export default function AdminLayout() {
  return (
    <RoleGate home="/admin">
      <Stack />
    </RoleGate>
  );
}
