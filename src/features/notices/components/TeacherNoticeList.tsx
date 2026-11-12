import { formatDistanceToNow } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, Icon, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { FilterChips } from '@/components/FilterChips';
import { ListCard } from '@/components/ListCard';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSession } from '@/features/auth/components/AuthProvider';

import { useTeacherNotices } from '../hooks';
import type { TeacherNotice } from '../teacherApi';
import { TeacherNoticeSheet } from './TeacherNoticeSheet';

type Filter = 'mine' | 'all';

// The teacher's Notices tab: their own notices or everything they can see (school notices
// from the office and notices for their classes), and a button to post one.
export function TeacherNoticeList() {
  const { colors } = useTheme();
  const { session } = useSession();
  const [filter, setFilter] = useState<Filter>('mine');
  const notices = useTeacherNotices(filter);
  const [open, setOpen] = useState<TeacherNotice | null>(null);

  let list;
  if (notices.isPending) list = <LoadingView />;
  else if (notices.isError) {
    list = <ErrorView message="Could not load notices." onRetry={() => notices.refetch()} />;
  } else {
    list = (
      <FlatList
        data={notices.data}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        renderItem={({ item }) => (
          <ListCard
            title={item.title}
            subtitle={item.body || undefined}
            meta={`${item.audienceLabel} · ${item.author ?? 'School office'} · ${formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}`}
            right={
              <Icon
                source={item.attachmentPath ? 'paperclip' : 'chevron-right'}
                size={20}
                color={colors.onSurfaceVariant}
              />
            }
            onPress={() => setOpen(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bell-outline"
            message={filter === 'mine' ? 'You have not posted any notices yet.' : 'No notices yet.'}
          />
        }
        refreshing={notices.isRefetching}
        onRefresh={() => notices.refetch()}
      />
    );
  }

  return (
    <Screen scroll={false}>
      <View style={styles.top}>
        <Button mode="contained" icon="plus" onPress={() => router.push('/teacher/notice-form')}>
          Post notice
        </Button>
      </View>
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'mine', label: 'Posted by me' },
          { value: 'all', label: 'All' },
        ]}
      />
      {list}
      <TeacherNoticeSheet
        notice={open}
        mine={!!open && open.createdBy === session?.user.id}
        onDismiss={() => setOpen(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 12 },
  list: { padding: 16, paddingTop: 8 },
  gap: { height: 10 },
});
