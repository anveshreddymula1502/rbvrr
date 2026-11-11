import { Tabs } from 'expo-router';
import { StyleSheet, type ColorValue } from 'react-native';
import { Icon, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  return (
    <Tabs
      screenOptions={{
        ...headerOptions(colors),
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
        name="notices"
        options={{ title: 'Notices', tabBarIcon: tabIcon('bell-outline', 'bell') }}
      />
      <Tabs.Screen
        name="homework"
        options={{
          title: 'Homework',
          tabBarIcon: tabIcon('book-open-outline', 'book-open-variant'),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: tabIcon('calendar-blank-outline', 'calendar-month'),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{ title: 'More', tabBarIcon: tabIcon('dots-horizontal', 'dots-horizontal') }}
      />
    </Tabs>
  );
}
