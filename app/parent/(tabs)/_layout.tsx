import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { Icon, useTheme } from 'react-native-paper';

function tabIcon(name: string) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    // The tab bar always passes a plain colour string here.
    return <Icon source={name} color={color as string} size={size} />;
  };
}

export default function ParentTabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="notices" options={{ title: 'Notices', tabBarIcon: tabIcon('bell') }} />
      <Tabs.Screen
        name="homework"
        options={{ title: 'Homework', tabBarIcon: tabIcon('book-open-variant') }}
      />
      <Tabs.Screen
        name="calendar"
        options={{ title: 'Calendar', tabBarIcon: tabIcon('calendar-month') }}
      />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: tabIcon('menu') }} />
    </Tabs>
  );
}
