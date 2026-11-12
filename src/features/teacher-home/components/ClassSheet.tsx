import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';
import { SectionHeader } from '@/components/SectionHeader';
import { useRoster } from '@/features/attendance/hooks';

import type { TeachingClass } from '../api';
import { classTeacherText } from '../classText';
import { AttendanceTask } from './AttendanceTask';
import { TaskCard } from './TaskCard';

type Props = {
  classInfo: TeachingClass | null; // null: closed
  onDismiss: () => void;
};

// Slides up when a class is tapped on Home: who teaches it, and what the teacher can do
// for that class right now.
export function ClassSheet({ classInfo, onDismiss }: Props) {
  return (
    <BottomSheet visible={classInfo !== null} onDismiss={onDismiss}>
      {classInfo ? <ClassActions classInfo={classInfo} onDismiss={onDismiss} /> : null}
    </BottomSheet>
  );
}

function ClassActions({
  classInfo,
  onDismiss,
}: {
  classInfo: TeachingClass;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const roster = useRoster(classInfo.id);
  const students = roster.data?.length;
  const go = (href: Href) => {
    onDismiss();
    router.push(href);
  };

  return (
    <>
      <View style={styles.title}>
        <Text variant="titleLarge" style={styles.bold}>
          {classInfo.name}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {[classTeacherText(classInfo), students !== undefined ? `${students} students` : null]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>

      <SectionHeader title="Attendance today" />
      <AttendanceTask classInfo={classInfo} onOpen={onDismiss} />
      {classInfo.isClassTeacher ? (
        <TaskCard
          icon="calendar-account"
          title="Leave requests"
          detail="Approve or reject leave for this class"
          onPress={() => {
            onDismiss();
            router.navigate('/teacher/leave');
          }}
        />
      ) : null}

      {/* Each opens the form with this class (and subject) already chosen. */}
      <SectionHeader title="Post" />
      {classInfo.subjects.map((subject) => (
        <Button
          key={subject}
          mode="outlined"
          icon="book-open-variant"
          onPress={() =>
            go({
              pathname: '/teacher/homework-form',
              params: { classId: classInfo.id, subjectName: subject },
            })
          }
        >
          Post {subject} homework
        </Button>
      ))}
      <Button
        mode="outlined"
        icon="bell-outline"
        onPress={() => go({ pathname: '/teacher/notice-form', params: { classId: classInfo.id } })}
      >
        Add notice for {classInfo.name}
      </Button>
    </>
  );
}

const styles = StyleSheet.create({
  title: { gap: 2, marginBottom: 4 },
  bold: { fontWeight: '600' },
});
