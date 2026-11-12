import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, useTheme } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';

import { useDeleteNotice } from '../hooks';
import type { TeacherNotice } from '../teacherApi';
import { NoticeContent } from './NoticeContent';

type Props = {
  notice: TeacherNotice | null;
  mine: boolean; // only the author may edit or delete
  onDismiss: () => void;
};

// A notice as parents see it; the teacher's own notices also get Edit and Delete.
export function TeacherNoticeSheet({ notice, mine, onDismiss }: Props) {
  const { colors } = useTheme();
  const remove = useDeleteNotice();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <BottomSheet visible={notice !== null} onDismiss={onDismiss}>
        {notice ? (
          <>
            <NoticeContent id={notice.id} initial={notice} />
            {mine ? (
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
                    router.push({ pathname: '/teacher/notice-form', params: { id: notice.id } });
                  }}
                >
                  Edit
                </Button>
              </View>
            ) : null}
          </>
        ) : null}
      </BottomSheet>
      <ConfirmDialog
        visible={confirming}
        title="Delete this notice?"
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
          notice &&
          remove.mutate(notice, {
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
