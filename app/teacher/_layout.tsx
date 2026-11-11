import { Stack } from 'expo-router';

import { RoleGate } from '@/features/auth/components/RoleGate';

export default function TeacherLayout() {
  return (
    <RoleGate home="/teacher">
      <Stack />
    </RoleGate>
  );
}
