import { Stack } from 'expo-router';

import { RoleGate } from '@/features/auth/components/RoleGate';

export default function ParentLayout() {
  return (
    <RoleGate home="/parent">
      <Stack />
    </RoleGate>
  );
}
