import { Tabs } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { SideMenu } from '@/features/menu/components/SideMenu';
import { PARENT_MENU } from '@/features/menu/items';
import { headerOptions } from '@/theme/navigation';
import { tabBarOptions, tabIcon } from '@/theme/tabs';

export default function ParentTabsLayout() {
  const { colors } = useTheme();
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
          ...tabBarOptions(colors, bottom),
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
      <SideMenu
        items={PARENT_MENU}
        profileHref="/parent/profile"
        visible={menuOpen}
        onDismiss={() => setMenuOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: { marginLeft: 4 },
});
