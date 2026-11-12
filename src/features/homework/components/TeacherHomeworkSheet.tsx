import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, useTheme } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';

import { useDeleteHomework } from '../hooks';
import type { TeacherHomework } from '../teacherApi';
import { HomeworkContent } from './HomeworkContent';

type Props = {
  homework: TeacherHomework | null;
  onDismiss: () => void;
};

// The teacher's own homework, as parents see it, with Edit and Delete.
export function TeacherHomeworkSheet({ homework, onDismiss }: Props) {
  const { colors } = useTheme();
  const remove = useDeleteHomework();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <BottomSheet visible={homework !== null} onDismiss={onDismiss}>
        {homework ? (
          <>
            <HomeworkContent id={homework.id} initial={homework} />
            <View style={styles.buttons}>
              <Button
                mode="outlined"
                icon="delete-outline"
                textColor={colors.error}
                style={styles.grow}
                onPress={() => setConfirming(true)}
              >
                Delete
              </Button>
              <Button
                mode="contained"
                icon="pencil"
                style={styles.grow}
                onPress={() => {
                  onDismiss();
                  router.push({ pathname: '/teacher/homework-form', params: { id: homework.id } });
                }}
              >
                Edit
              </Button>
            </View>
          </>
        ) : null}
      </BottomSheet>
      <ConfirmDialog
        visible={confirming}
        title="Delete this homework?"
        message="Parents will no longer see it. This cannot be undone."
        confirmLabel="Delete"
        danger
        busy={remove.isPending}
        error={remove.isError ? 'Could not delete. Please try again.' : null}
        onDismiss={() => {
          remove.reset();
          setConfirming(false);
        }}
        onConfirm={() =>
          homework &&
          remove.mutate(homework, {
            onSuccess: () => {
              setConfirming(false);
              onDismiss();
            },
          })
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  grow: { flex: 1 },
});
