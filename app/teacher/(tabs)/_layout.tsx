import { Tabs } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SideMenu } from '@/features/menu/components/SideMenu';
import { TEACHER_MENU } from '@/features/menu/items';
import { TeacherGreeting } from '@/features/teacher-home/components/TeacherGreeting';
import { headerOptions } from '@/theme/navigation';
import { tabBarOptions, tabIcon } from '@/theme/tabs';

export default function TeacherTabsLayout() {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          ...headerOptions(colors),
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
          options={{
            title: 'Home',
            // A greeting with today's date instead of the word "Home".
            headerTitle: () => <TeacherGreeting />,
            tabBarIcon: tabIcon('home-outline', 'home'),
          }}
        />
        <Tabs.Screen
          name="attendance"
          options={{
            title: 'Attendance',
            tabBarIcon: tabIcon('calendar-check-outline', 'calendar-check'),
          }}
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
        <Tabs.Screen
          name="marks"
          options={{ title: 'Marks', tabBarIcon: tabIcon('chart-box-outline', 'chart-box') }}
        />
      </Tabs>
      <SideMenu
        items={TEACHER_MENU}
        profileHref="/teacher/profile"
        visible={menuOpen}
        onDismiss={() => setMenuOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: { marginLeft: 4 },
});
