import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, List, Modal, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InitialsAvatar } from '@/components/InitialsAvatar';
import { SignOutButton } from '@/features/auth/components/SignOutButton';
import { useMyProfile } from '@/features/auth/hooks';

export const PARENT_MENU: { title: string; icon: string; href: Href }[] = [
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/parent/attendance' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
];

type Props = {
  visible: boolean;
  onDismiss: () => void;
};

// The panel behind the ☰ button: the parent (tap for their profile), the less-used
// screens, and sign out.
export function SideMenu({ visible, onDismiss }: Props) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { data: profile } = useMyProfile();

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
          { backgroundColor: colors.background, paddingTop: top + 12, paddingBottom: bottom + 8 },
        ]}
      >
        <Pressable
          onPress={() => open('/parent/profile')}
          accessibilityRole="button"
          accessibilityLabel={`${profile?.full_name ?? 'Your'} profile`}
          android_ripple={{ color: colors.surfaceVariant }}
          style={({ pressed }) => [
            styles.profile,
            pressed && { backgroundColor: colors.surfaceVariant },
          ]}
        >
          <InitialsAvatar name={profile?.full_name ?? ''} size={48} />
          <View style={styles.profileText}>
            <Text variant="titleMedium" style={styles.name} numberOfLines={1}>
              {profile?.full_name ?? ' '}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.primary }}>
              View profile
            </Text>
          </View>
          <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
        </Pressable>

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
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  profileText: { flex: 1 },
  name: { fontWeight: '600' },
  items: { flex: 1, paddingVertical: 8 },
  footer: { paddingHorizontal: 8, paddingTop: 8, alignItems: 'flex-start' },
});
