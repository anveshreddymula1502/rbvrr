import { router, type Href } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet } from 'react-native';
import { Divider, List } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { Screen } from '@/components/Screen';

const ITEMS: { title: string; icon: string; href: Href }[] = [
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/parent/attendance' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
  { title: 'My profile', icon: 'account-circle-outline', href: '/parent/profile' },
];

export default function MoreScreen() {
  return (
    <Screen>
      <Panel style={styles.menu}>
        {ITEMS.map((item, i) => (
          <Fragment key={item.title}>
            {i > 0 ? <Divider /> : null}
            <List.Item
              title={item.title}
              left={(props) => <List.Icon {...props} icon={item.icon} />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => router.push(item.href)}
              accessibilityRole="button"
            />
          </Fragment>
        ))}
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  menu: { padding: 0, overflow: 'hidden' },
});
