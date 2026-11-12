import { format } from 'date-fns';
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { useMyProfile } from '@/features/auth/hooks';

export function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// The teacher Home header: "Good morning, K. Lakshmi" over today's date.
export function TeacherGreeting() {
  const { colors } = useTheme();
  const { data: profile } = useMyProfile();
  const now = new Date();
  const greeting = `${greetingFor(now.getHours())}${profile ? `, ${profile.full_name}` : ''}`;
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${greeting}. ${format(now, 'EEEE, d MMMM')}`}
    >
      <Text variant="titleMedium" style={{ fontWeight: '600' }} numberOfLines={1}>
        {greeting}
      </Text>
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
        {format(now, 'EEEE, d MMMM')}
      </Text>
    </View>
  );
}
