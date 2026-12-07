import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { useTodayAttendance } from '@/features/attendance/hooks';
import { countStatuses, countsText } from '@/features/attendance/marking';
import { useClassLeaves } from '@/features/leave/hooks';
import { useMarksApprovals } from '@/features/marks/hooks';
import { today } from '@/lib/dates';
import { attendanceColors } from '@/theme';

import type { TeachingClass } from '../api';
import { useHomeworkPostedToday } from '../hooks';
import { openRegister } from '../openRegister';

type Item = {
  key: string;
  done: boolean;
  title: string;
  detail?: string;
  onPress?: () => void;
};

// "TODAY 1 of 2 done": attendance for each class the teacher is class teacher of and
// leave requests to review tick off as they are done; marks waiting for approval show
// while there are any. Homework posted today is shown as information (not every day
// has homework), opening the Homework tab.
export function TodayChecklist({ ownClasses }: { ownClasses: TeachingClass[] }) {
  const { colors } = useTheme();
  const day = today();
  const ownIds = ownClasses.map((c) => c.id);
  const attendance = useTodayAttendance(ownIds);
  const leaves = useClassLeaves(ownIds, day);
  const homework = useHomeworkPostedToday();
  const approvals = useMarksApprovals();

  const tasks: Item[] = ownClasses.map((c) => {
    const marked = attendance[c.id];
    return {
      key: `attendance-${c.id}`,
      done: !!marked?.length,
      title: marked?.length ? `Attendance marked · ${c.name}` : `Mark attendance · ${c.name}`,
      detail:
        marked === undefined
          ? 'Checking…'
          : marked.length
            ? countsText(countStatuses(marked))
            : undefined,
      onPress: () => openRegister(c.id, day),
    };
  });
  if (ownIds.length > 0) {
    const pending = (leaves.data ?? []).filter((l) => l.status === 'pending').length;
    tasks.push({
      key: 'leave',
      done: !leaves.isPending && pending === 0,
      title: pending
        ? `${pending} leave ${pending === 1 ? 'request' : 'requests'} to review`
        : 'No leave requests waiting',
      onPress: () => router.navigate('/teacher/leave'),
    });
  }
  // Shown only while subject teachers' marks wait for this class teacher.
  const waiting = approvals.data?.length ?? 0;
  if (waiting > 0) {
    tasks.push({
      key: 'marks',
      done: false,
      title: `Marks to approve · ${waiting} ${waiting === 1 ? 'subject' : 'subjects'}`,
      onPress: () => router.navigate('/teacher/marks'),
    });
  }
  const done = tasks.filter((t) => t.done).length;
  const posted = homework.data ?? 0;
  const homeworkItem: Item = {
    key: 'homework',
    done: posted > 0,
    title: posted
      ? `Homework posted · ${posted} ${posted === 1 ? 'item' : 'items'}`
      : 'No homework posted today',
    onPress: () => router.navigate('/teacher/homework'),
  };

  return (
    <View style={styles.block}>
      <View style={styles.head}>
        <Text
          variant="labelMedium"
          style={[styles.label, { color: colors.onSurfaceVariant }]}
          accessibilityRole="header"
        >
          TODAY
        </Text>
        {tasks.length > 0 ? (
          <>
            <View style={[styles.track, { backgroundColor: colors.surfaceVariant }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${(done / tasks.length) * 100}%`,
                    backgroundColor: attendanceColors.present.text,
                  },
                ]}
              />
            </View>
            <Text variant="labelMedium" style={{ color: colors.onSurfaceVariant }}>
              {done === tasks.length ? 'All done' : `${done} of ${tasks.length} done`}
            </Text>
          </>
        ) : null}
      </View>
      <Panel style={styles.panel}>
        {[...tasks, homeworkItem].map((item, i) => (
          <Fragment key={item.key}>
            {i > 0 ? <Divider /> : null}
            <Row item={item} />
          </Fragment>
        ))}
      </Panel>
    </View>
  );
}

function Row({ item }: { item: Item }) {
  const { colors } = useTheme();
  const content = (
    <>
      <Icon
        source={item.done ? 'check-circle' : 'circle-outline'}
        size={24}
        color={item.done ? attendanceColors.present.text : colors.primary}
      />
      <View style={styles.text}>
        <Text
          variant="titleSmall"
          style={[
            styles.title,
            item.done ? { color: colors.onSurfaceVariant } : { color: colors.onSurface },
          ]}
        >
          {item.title}
        </Text>
        {item.detail ? (
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {item.detail}
          </Text>
        ) : null}
      </View>
      {item.onPress ? (
        <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
      ) : null}
    </>
  );
  if (!item.onPress) {
    return (
      <View
        style={styles.row}
        accessible
        accessibilityLabel={`${item.done ? 'Done' : 'To do'}: ${item.title}`}
      >
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={item.onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.done ? 'Done' : 'To do'}: ${item.title}${item.detail ? `, ${item.detail}` : ''}`}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceVariant }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  label: { letterSpacing: 0.8, fontWeight: '600' },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  panel: { paddingVertical: 2, paddingHorizontal: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
