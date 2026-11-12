import { Tabs } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { UnreadDot } from '@/components/UnreadDot';
import { ChildSwitcher } from '@/features/children/components/ChildSwitcher';
import { SideMenu } from '@/features/menu/components/SideMenu';
import { useUnreadCounts } from '@/features/menu/hooks';
import { PARENT_MENU } from '@/features/menu/items';
import { headerOptions } from '@/theme/navigation';
import { tabBarOptions, tabIcon } from '@/theme/tabs';

export default function ParentTabsLayout() {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const unread = useUnreadCounts();
  const anyUnread = unread.notices > 0 || unread.homework > 0;
  const menuItems = PARENT_MENU.map((item) => ({
    ...item,
    dot:
      (item.href === '/parent/notices' && unread.notices > 0) ||
      (item.href === '/parent/homework' && unread.homework > 0),
  }));

  return (
    <>
      <Tabs
        screenOptions={{
          ...headerOptions(colors),
          // The child being shown replaces the page name; the tab bar says which page it is.
          headerTitle: () => <ChildSwitcher />,
          headerTitleAlign: 'left',
          headerLeft: () => (
            <View>
              <IconButton
                icon="menu"
                onPress={() => setMenuOpen(true)}
                accessibilityLabel={anyUnread ? 'Open menu, new notices or homework' : 'Open menu'}
                style={styles.menuButton}
              />
              {anyUnread ? <UnreadDot style={styles.menuDot} /> : null}
            </View>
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
            tabBarIcon: tabIcon('book-open-outline', 'book-open-variant', unread.homework > 0),
            tabBarAccessibilityLabel: unread.homework > 0 ? 'Homework, new' : 'Homework',
          }}
        />
        <Tabs.Screen
          name="notices"
          options={{
            title: 'Notices',
            tabBarIcon: tabIcon('bell-outline', 'bell', unread.notices > 0),
            tabBarAccessibilityLabel: unread.notices > 0 ? 'Notices, new' : 'Notices',
          }}
        />
      </Tabs>
      <SideMenu
        items={menuItems}
        profileHref="/parent/profile"
        visible={menuOpen}
        onDismiss={() => setMenuOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: { marginLeft: 4 },
  menuDot: { position: 'absolute', top: 10, right: 8, pointerEvents: 'none' },
});
