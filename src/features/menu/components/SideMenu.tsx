import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Divider,
  Drawer,
  HelperText,
  Icon,
  Modal,
  Portal,
  Text,
  useTheme,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InitialsAvatar } from '@/components/InitialsAvatar';
import { authErrorMessage } from '@/features/auth/errors';
import { useMyProfile, useSignOut } from '@/features/auth/hooks';
import { useSchool } from '@/features/school/hooks';
import { schoolLogo } from '@/theme';

// Every parent feature, in the same order as the tab bar, then the extra screens.
export const PARENT_MENU: { title: string; icon: string; href: string }[] = [
  { title: 'Home', icon: 'home-outline', href: '/parent' },
  { title: 'Calendar', icon: 'calendar-blank-outline', href: '/parent/calendar' },
  { title: 'Fees', icon: 'wallet-outline', href: '/parent/fees' },
  { title: 'Homework', icon: 'book-open-outline', href: '/parent/homework' },
  { title: 'Notices', icon: 'bell-outline', href: '/parent/notices' },
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/parent/attendance' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
];

type Props = {
  visible: boolean;
  onDismiss: () => void;
};

// The ☰ menu: a navigation drawer that slides in from the left, leaving part of the
// page visible. School logo, the parent (tap for profile), every feature, sign out.
export function SideMenu({ visible, onDismiss }: Props) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const pathname = usePathname();
  const { data: profile } = useMyProfile();
  const signOut = useSignOut();
  const { data: school } = useSchool();

  const width = Math.min(screenWidth * 0.75, 300);
  const [slide] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!visible) return;
    slide.setValue(0);
    Animated.timing(slide, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, slide]);
  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] });

  const go = (href: string) => {
    onDismiss();
    router.navigate(href as Href);
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        // Paper keeps modals clear of the status bar; the drawer runs the full height
        // instead and adds that space inside, once.
        style={styles.fullHeight}
        // Only as wide as the panel, so taps beside it reach the backdrop and close it.
        contentContainerStyle={[styles.frame, { width }]}
      >
        <Animated.View
          style={[
            styles.panel,
            {
              width,
              backgroundColor: colors.background,
              paddingTop: top + 12,
              paddingBottom: bottom + 8,
              transform: [{ translateX }],
            },
          ]}
        >
          <View style={styles.school}>
            <Image source={schoolLogo} style={styles.logo} accessibilityLabel="School logo" />
            {school ? (
              <Text
                variant="labelMedium"
                style={[styles.schoolName, { color: colors.onSurfaceVariant }]}
                numberOfLines={2}
              >
                {school.name}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => go('/parent/profile')}
            accessibilityRole="button"
            accessibilityLabel={`${profile?.full_name ?? 'Your'} profile`}
            style={({ pressed }) => [
              styles.profile,
              {
                backgroundColor: pressed ? colors.surfaceVariant : colors.elevation.level1,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <InitialsAvatar name={profile?.full_name ?? ''} size={40} />
            <View style={styles.grow}>
              <Text variant="titleSmall" style={styles.bold} numberOfLines={1}>
                {profile?.full_name ?? ' '}
              </Text>
              <Text variant="bodySmall" style={{ color: colors.primary }}>
                View profile
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>

          <ScrollView style={styles.grow} contentContainerStyle={styles.items}>
            {PARENT_MENU.map((item) => (
              <Drawer.Item
                key={item.href}
                label={item.title}
                icon={item.icon}
                active={pathname === item.href}
                onPress={() => go(item.href)}
                accessibilityLabel={item.title}
                style={styles.item}
              />
            ))}
          </ScrollView>

          <Divider />
          <View style={styles.footer}>
            {/* A full-width row like the items above, in red. */}
            <Drawer.Item
              label={signOut.isPending ? 'Signing out…' : 'Sign out'}
              icon="logout"
              onPress={() => signOut.mutate()}
              disabled={signOut.isPending}
              accessibilityLabel="Sign out"
              style={styles.item}
              theme={{ colors: { onSurfaceVariant: colors.error } }}
            />
            {signOut.error ? (
              <HelperText type="error">{authErrorMessage(signOut.error)}</HelperText>
            ) : null}
          </View>
        </Animated.View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  fullHeight: { marginTop: 0, marginBottom: 0 },
  frame: { flex: 1, alignSelf: 'flex-start', justifyContent: 'flex-start' },
  panel: {
    flex: 1,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  school: { alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingBottom: 16 },
  logo: { width: 56, height: 56 },
  schoolName: { textAlign: 'center' },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  grow: { flex: 1 },
  bold: { fontWeight: '600' },
  items: { paddingVertical: 12 },
  item: { marginHorizontal: 12 },
  footer: { paddingTop: 8 },
});
