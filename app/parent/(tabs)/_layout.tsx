import { Tabs } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, type ColorValue } from 'react-native';
import { Icon, IconButton, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { SideMenu } from '@/features/menu/components/SideMenu';
import { headerOptions } from '@/theme/navigation';

// Outline icon normally, filled icon for the open tab.
function tabIcon(outline: string, filled: string) {
  return function TabIcon(props: { color: ColorValue; size: number; focused: boolean }) {
    // The tab bar always passes a plain colour string here.
    return (
      <Icon source={props.focused ? filled : outline} color={props.color as string} size={24} />
    );
  };
}

export default function ParentTabsLayout() {
  const { colors } = useTheme();
  // Room for icon + label, plus the phone's home-indicator area.
  const { bottom } = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          ...headerOptions(colors),
          // The child being shown replaces the page name; the tab bar says which page it is.
          headerTitle: () => <ChildSwitcher />,
          headerTitleAlign: 'left',
          headerLeft: () => (
            <IconButton
              icon="menu"
              onPress={() => setMenuOpen(true)}
              accessibilityLabel="Open menu"
              style={styles.menuButton}
            />
          ),
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.onSurfaceVariant,
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopColor: colors.outlineVariant,
            borderTopWidth: StyleSheet.hairlineWidth,
            elevation: 0,
            height: 64 + bottom,
            paddingTop: 6,
            paddingBottom: 6 + bottom,
          },
          tabBarLabelStyle: { fontSize: 11, lineHeight: 14, fontWeight: '500' },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: 'Home', tabBarIcon: tabIcon('home-outline', 'home') }}
        />
        <Tabs.Screen
          name="calendar"
          options={{
            title: 'Calendar',
            tabBarIcon: tabIcon('calendar-blank-outline', 'calendar-month'),
          }}
        />
        <Tabs.Screen
          name="fees"
          options={{ title: 'Fees', tabBarIcon: tabIcon('wallet-outline', 'wallet') }}
        />
        <Tabs.Screen
          name="homework"
          options={{
            title: 'Homework',
            tabBarIcon: tabIcon('book-open-outline', 'book-open-variant'),
          }}
        />
        <Tabs.Screen
          name="notices"
          options={{ title: 'Notices', tabBarIcon: tabIcon('bell-outline', 'bell') }}
        />
      </Tabs>
      <SideMenu visible={menuOpen} onDismiss={() => setMenuOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: { marginLeft: 4 },
});
