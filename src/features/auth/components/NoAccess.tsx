import { StyleSheet, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import { ContactOffice } from '@/features/school/components/ContactOffice';

import type { NoAccessReason } from '../homeRoute';
import { SignOutButton } from './SignOutButton';

const MESSAGES: Record<NoAccessReason, string> = {
  'not-registered': 'Your number is not registered with the school.',
  'admin-web-only':
    'The admin panel works on a computer. Open the RBVRR admin website to continue.',
  alumni: 'The alumni section is coming soon.',
};

// Shown to someone who is logged in but has no screen in the app yet.
export function NoAccess({ reason }: { reason: NoAccessReason }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ContactOffice message={MESSAGES[reason]} />
      <SignOutButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 24 },
});
