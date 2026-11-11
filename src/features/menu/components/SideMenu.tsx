import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { Icon, IconButton, Modal, Portal, Text, useTheme } from 'react-native-paper';

import { InitialsAvatar } from '@/components/InitialsAvatar';
import { SignOutButton } from '@/features/auth/components/SignOutButton';
import { useMyProfile } from '@/features/auth/hooks';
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

// The ☰ menu: a centred card with the school logo, the parent (tap for profile),
// every feature as a tile, and sign out.
export function SideMenu({ visible, onDismiss }: Props) {
  const { colors } = useTheme();
  const pathname = usePathname();
  const { data: profile } = useMyProfile();
  const { data: school } = useSchool();

  // Paper fades the card in; this adds a gentle grow from 96% so it eases into place.
  const [scale] = useState(() => new Animated.Value(0.96));
  useEffect(() => {
    if (!visible) return;
    scale.setValue(0.96);
    Animated.timing(scale, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, scale]);

  const go = (href: string) => {
    onDismiss();
    router.navigate(href as Href);
  };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.frame}>
        <Animated.View
          style={[styles.card, { backgroundColor: colors.background, transform: [{ scale }] }]}
        >
          <IconButton
            icon="close"
            size={20}
            onPress={onDismiss}
            accessibilityLabel="Close menu"
            style={styles.close}
          />
          <View style={styles.school}>
            <Image source={schoolLogo} style={styles.logo} accessibilityLabel="School logo" />
            {school ? (
              <Text
                variant="bodySmall"
                style={[styles.center, { color: colors.onSurfaceVariant }]}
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

          <View style={styles.grid}>
            {PARENT_MENU.map((item) => {
              const current = pathname === item.href;
              return (
                <Pressable
                  key={item.href}
                  onPress={() => go(item.href)}
                  style={styles.tile}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  accessibilityState={{ selected: current }}
                >
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: current
                          ? colors.primaryContainer
                          : colors.elevation.level1,
                        borderColor: current ? colors.primaryContainer : colors.outlineVariant,
                      },
                    ]}
                  >
                    <Icon
                      source={item.icon}
                      size={24}
                      color={current ? colors.primary : colors.onSurface}
                    />
                  </View>
                  <Text
                    variant="labelSmall"
                    numberOfLines={1}
                    style={{ color: current ? colors.primary : colors.onSurface }}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.footer}>
            <SignOutButton />
          </View>
        </Animated.View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'center', width: '90%', maxWidth: 400 },
  card: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 16,
  },
  close: { position: 'absolute', top: 4, right: 4, zIndex: 1 },
  school: { alignItems: 'center', gap: 6, paddingHorizontal: 24 },
  logo: { width: 64, height: 64 },
  center: { textAlign: 'center' },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  grow: { flex: 1 },
  bold: { fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  tile: { width: '25%', alignItems: 'center', gap: 6 },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { alignItems: 'center' },
});
