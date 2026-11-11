import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';

import { useMyProfile } from '../hooks';
import { SignOutButton } from './SignOutButton';

const ROLE_LABELS = {
  admin: 'Office admin',
  teacher: 'Teacher',
  parent: 'Parent',
  alumni: 'Alumni',
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => /[a-z]/i.test(part[0] ?? ''))
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function ProfileView() {
  const { colors } = useTheme();
  const profile = useMyProfile();

  if (profile.isPending) return <LoadingView />;
  if (profile.isError || !profile.data) {
    return <ErrorView message="Could not load your profile." onRetry={() => profile.refetch()} />;
  }

  const { full_name, phone, role } = profile.data;
  // Stored as 91XXXXXXXXXX; shown as +91 XXXXX XXXXX.
  const mobile = phone.replace(/^91(\d{5})(\d{5})$/, '+91 $1 $2');

  return (
    <Screen>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryContainer }]}>
          <Text variant="titleLarge" style={{ color: colors.primary }}>
            {initials(full_name)}
          </Text>
        </View>
        <Text variant="titleLarge" style={styles.name}>
          {full_name}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {ROLE_LABELS[role]}
        </Text>
      </View>

      <Panel style={styles.details}>
        <View style={styles.row}>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            Mobile
          </Text>
          <Text variant="bodyMedium">{mobile}</Text>
        </View>
        <Divider />
        <View style={styles.row}>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            Role
          </Text>
          <Text variant="bodyMedium">{ROLE_LABELS[role]}</Text>
        </View>
      </Panel>

      <SignOutButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 4, paddingVertical: 16 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  name: { fontWeight: '600' },
  details: { paddingVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
});
