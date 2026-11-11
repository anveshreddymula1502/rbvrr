import { router, type Href } from 'expo-router';
import { List } from 'react-native-paper';

import { Screen } from '@/components/Screen';

const ITEMS: { title: string; icon: string; href: Href }[] = [
  { title: 'Attendance', icon: 'calendar-check', href: '/parent/attendance' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
  { title: 'My profile', icon: 'account-circle-outline', href: '/parent/profile' },
];

export default function MoreScreen() {
  return (
    <Screen contentStyle={{ padding: 0, gap: 0 }}>
      {ITEMS.map((item) => (
        <List.Item
          key={item.title}
          title={item.title}
          left={(props) => <List.Icon {...props} icon={item.icon} />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => router.push(item.href)}
          accessibilityRole="button"
        />
      ))}
    </Screen>
  );
}
