import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';

import { useMyProfile } from '../hooks';
import { SignOutButton } from './SignOutButton';

const ROLE_LABELS = {
  admin: 'Office admin',
  teacher: 'Teacher',
  parent: 'Parent',
  alumni: 'Alumni',
};

export function ProfileView() {
  const { colors } = useTheme();
  const profile = useMyProfile();

  if (profile.isPending) return <LoadingView />;
  if (profile.isError || !profile.data) {
    return <ErrorView message="Could not load your profile." onRetry={() => profile.refetch()} />;
  }

  const { full_name, phone, role } = profile.data;
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="headlineSmall">{full_name}</Text>
      <Text variant="bodyLarge">{ROLE_LABELS[role]}</Text>
      <Text variant="bodyLarge">+{phone}</Text>
      <View style={styles.actions}>
        <SignOutButton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8 },
  actions: { marginTop: 24 },
});
