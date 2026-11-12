import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';

import type { TeachingClass } from '../api';
import { useTeachingClasses } from '../hooks';
import { ClassSheet } from './ClassSheet';
import { ClassTile } from './ClassTile';
import { TodayChecklist } from './TodayChecklist';

// The teacher's Home (greeting in the header): a "today" checklist that ticks off as
// attendance is marked and leave reviewed, then every class as a tile with quick actions.
// Tapping a tile opens the class sheet.
export function TeacherHomeView() {
  const queryClient = useQueryClient();
  const classes = useTeachingClasses();
  const [openClass, setOpenClass] = useState<TeachingClass | null>(null);

  if (classes.isPending) return <LoadingView />;
  if (classes.isError) {
    return <ErrorView message="Could not load your classes." onRetry={() => classes.refetch()} />;
  }
  if (classes.data.length === 0) {
    return (
      <EmptyState
        icon="google-classroom"
        message="No classes are assigned to you yet. The school office assigns classes and subjects."
      />
    );
  }

  const ownClasses = classes.data.filter((c) => c.isClassTeacher);
  const single = classes.data.length === 1;
  const refresh = () => {
    classes.refetch();
    for (const key of ['class-attendance', 'class-leaves', 'homework-posted', 'roster']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  return (
    <Screen refreshing={classes.isRefetching} onRefresh={refresh}>
      <TodayChecklist ownClasses={ownClasses} />

      <SectionHeader title="My classes" />
      <View style={styles.grid}>
        {classes.data.map((c) => (
          <View key={c.id} style={single ? styles.full : styles.half}>
            <ClassTile classInfo={c} onOpen={() => setOpenClass(c)} />
          </View>
        ))}
      </View>
      <ClassSheet classInfo={openClass} onDismiss={() => setOpenClass(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  // Two tiles a row: just under half the width each, leaving room for the gap.
  half: { width: '47%', flexGrow: 1 },
  full: { width: '100%' },
});
