import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';
import { useClassAttendance, useRoster } from '@/features/attendance/hooks';
import { savedOn } from '@/features/attendance/marking';
import { today } from '@/lib/dates';
import { attendanceColors } from '@/theme';

import type { TeachingClass } from '../api';
import { openRegister } from '../openRegister';

type Props = {
  classInfo: TeachingClass;
  onOpen: () => void; // the class sheet with everything for this class
};

// One class on the teacher Home: who teaches it, size, today's attendance, and quick
// actions: attendance, post homework (when they teach a subject there), add a notice.
export function ClassTile({ classInfo, onOpen }: Props) {
  const { colors } = useTheme();
  const roster = useRoster(classInfo.id);
  const attendance = useClassAttendance(classInfo.id);
  const day = today();
  const marked = Object.values(savedOn(attendance.data ?? [], day));
  const present = marked.filter((s) => s === 'present').length;
  const students = roster.data?.length;

  const status = attendance.isPending
    ? { text: 'Checking…', color: colors.onSurfaceVariant, icon: 'circle-small' }
    : marked.length
      ? {
          text: `Marked · ${present}/${marked.length}`,
          color: attendanceColors.present.text,
          icon: 'check-circle',
        }
      : { text: 'Not marked', color: colors.error, icon: 'circle-medium' };

  return (
    <Panel style={styles.tile}>
      {/* Only the details open the sheet, so the action buttons are not nested in it. */}
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${classInfo.name}, ${classInfo.isClassTeacher ? 'class teacher' : classInfo.subjects.join(', ')}, attendance ${status.text}. More`}
        style={({ pressed }) => [styles.info, pressed && { opacity: 0.6 }]}
      >
        <Text variant="titleMedium" style={styles.bold} numberOfLines={1}>
          {classInfo.name}
        </Text>
        <View style={styles.line}>
          {classInfo.isClassTeacher ? (
            <Icon source="star" size={14} color={colors.primary} />
          ) : null}
          <Text
            variant="bodySmall"
            style={{ color: colors.onSurfaceVariant, flexShrink: 1 }}
            numberOfLines={1}
          >
            {classInfo.isClassTeacher ? 'Class teacher' : classInfo.subjects.join(', ')}
          </Text>
        </View>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {students === undefined ? ' ' : `${students} students`}
        </Text>
        <View style={styles.line}>
          <Icon source={status.icon} size={16} color={status.color} />
          <Text variant="labelMedium" style={{ color: status.color }}>
            {status.text}
          </Text>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <IconButton
          icon="calendar-check"
          mode="contained-tonal"
          containerColor={colors.primaryContainer}
          iconColor={colors.primary}
          size={20}
          style={styles.action}
          onPress={() => openRegister(classInfo.id, day)}
          accessibilityLabel={`Attendance, ${classInfo.name}`}
        />
        <IconButton
          icon="book-open-variant"
          mode="contained-tonal"
          containerColor={classInfo.subjects.length ? colors.primaryContainer : undefined}
          iconColor={classInfo.subjects.length ? colors.primary : undefined}
          size={20}
          style={styles.action}
          disabled={classInfo.subjects.length === 0}
          onPress={() =>
            router.push({ pathname: '/teacher/homework-form', params: { classId: classInfo.id } })
          }
          accessibilityLabel={`Post homework, ${classInfo.name}`}
        />
        <IconButton
          icon="bell-outline"
          mode="contained-tonal"
          containerColor={colors.primaryContainer}
          iconColor={colors.primary}
          size={20}
          style={styles.action}
          onPress={() =>
            router.push({ pathname: '/teacher/notice-form', params: { classId: classInfo.id } })
          }
          accessibilityLabel={`Add notice, ${classInfo.name}`}
        />
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  tile: { paddingBottom: 8 },
  info: { gap: 4 },
  bold: { fontWeight: '700' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actions: { flexDirection: 'row', gap: 4, marginTop: 6, marginLeft: -4 },
  action: { margin: 0 },
});
