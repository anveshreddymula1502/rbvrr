import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Divider, List, Modal, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SignOutButton } from '@/features/auth/components/SignOutButton';
import { useMyProfile } from '@/features/auth/hooks';
import { useSchool } from '@/features/school/hooks';

export const PARENT_MENU: { title: string; icon: string; href: Href }[] = [
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/parent/attendance' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
  { title: 'My profile', icon: 'account-circle-outline', href: '/parent/profile' },
];

type Props = {
  visible: boolean;
  onDismiss: () => void;
};

// The panel behind the ☰ button: who is logged in, the less-used screens, and sign out.
export function SideMenu({ visible, onDismiss }: Props) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { data: profile } = useMyProfile();
  const { data: school } = useSchool();

  const open = (href: Href) => {
    onDismiss();
    router.push(href);
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.panel,
          { backgroundColor: colors.background, paddingTop: top + 16, paddingBottom: bottom + 8 },
        ]}
      >
        <View style={styles.header}>
          <Text variant="titleLarge" style={[styles.school, { color: colors.primary }]}>
            {school?.short_name ?? ' '}
          </Text>
          {profile ? (
            <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
              {profile.full_name}
            </Text>
          ) : null}
        </View>
        <Divider />
        <View style={styles.items}>
          {PARENT_MENU.map((item) => (
            <List.Item
              key={item.title}
              title={item.title}
              left={(props) => <List.Icon {...props} icon={item.icon} />}
              onPress={() => open(item.href)}
              accessibilityRole="button"
            />
          ))}
        </View>
        <Divider />
        <View style={styles.footer}>
          <SignOutButton />
        </View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  // Pinned to the left edge, full height, instead of Paper's centred dialog.
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '80%',
    maxWidth: 320,
    justifyContent: 'flex-start',
  },
  header: { paddingHorizontal: 20, paddingBottom: 16, gap: 2 },
  school: { fontWeight: '700' },
  items: { flex: 1, paddingVertical: 8 },
  footer: { paddingHorizontal: 8, paddingTop: 8, alignItems: 'flex-start' },
});
