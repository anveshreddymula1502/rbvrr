import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { InfoRow } from '@/components/InfoRow';
import { InitialsAvatar } from '@/components/InitialsAvatar';
import { LoadingView } from '@/components/LoadingView';
import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';

import { useMyProfile } from '../hooks';
import { SignOutButton } from './SignOutButton';

const ROLE_LABELS = {
  admin: 'Office admin',
  teacher: 'Teacher',
  parent: 'Parent',
  alumni: 'Alumni',
};

// Stored as 91XXXXXXXXXX; shown as +91 XXXXX XXXXX.
function formatMobile(phone: string): string {
  return phone.replace(/^91(\d{5})(\d{5})$/, '+91 $1 $2');
}

type Props = {
  // Extra sections for this role, e.g. the parent's children.
  children?: ReactNode;
};

export function ProfileView({ children }: Props) {
  const { colors } = useTheme();
  const profile = useMyProfile();

  if (profile.isPending) return <LoadingView />;
  if (profile.isError || !profile.data) {
    return <ErrorView message="Could not load your profile." onRetry={() => profile.refetch()} />;
  }

  const { full_name, phone, role } = profile.data;

  return (
    <Screen>
      <View style={styles.header}>
        <InitialsAvatar name={full_name} size={72} />
        <Text variant="titleLarge" style={styles.name}>
          {full_name}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {ROLE_LABELS[role]}
        </Text>
      </View>

      <SectionHeader title="Contact" />
      <Panel style={styles.details}>
        <InfoRow label="Mobile" value={formatMobile(phone)} />
      </Panel>

      {children}

      <View style={styles.signOut}>
        <SignOutButton />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 4, paddingTop: 8, paddingBottom: 8 },
  name: { fontWeight: '600', marginTop: 8 },
  details: { paddingVertical: 4 },
  signOut: { marginTop: 8 },
});
