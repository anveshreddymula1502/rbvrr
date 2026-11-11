import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { FilterChips } from '@/components/FilterChips';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSelectedChild } from '@/features/children/components/ChildProvider';

import type { NoticeFilter } from '../api';
import { useNotices, useReadNotices } from '../hooks';
import { NoticeCard } from './NoticeCard';
import { NoticeSheet, type OpenNotice } from './NoticeSheet';

// 'unread' is worked out on the phone (read state is stored here), from all notices.
type NoticeView = 'unread' | NoticeFilter;

const VIEWS: { value: NoticeView; label: string }[] = [
  { value: 'unread', label: 'Unread' },
  { value: 'all', label: 'All' },
  { value: 'school', label: 'General' },
  { value: 'class', label: 'Class' },
];

// Load more pages until the Unread view has this many to show (or there are no more).
const UNREAD_TARGET = 10;

// Notices for the selected child, newest first. Opens on the ones not read yet.
export function NoticeList() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const [view, setView] = useState<NoticeView>('unread');
  const notices = useNotices(selected.classId, view === 'unread' ? 'all' : view);
  const { loaded, isRead, markAllRead } = useReadNotices();
  const [open, setOpen] = useState<OpenNotice>(null);

  const all = notices.data?.pages.flat() ?? [];
  const items = view === 'unread' ? all.filter((n) => !isRead(n)) : all;

  // Unread notices can be spread over several pages; keep loading until there are enough.
  const needMore =
    view === 'unread' &&
    items.length < UNREAD_TARGET &&
    notices.hasNextPage &&
    !notices.isFetchingNextPage;
  useEffect(() => {
    if (needMore) notices.fetchNextPage();
  }, [needMore, notices]);

  return (
    <Screen scroll={false}>
      <FilterChips options={VIEWS} value={view} onChange={setView} />

      {notices.isPending || !loaded ? (
        <LoadingView />
      ) : notices.isError ? (
        <ErrorView message="Could not load notices." onRetry={() => notices.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            view === 'unread' && items.length > 0 ? (
              <View style={styles.header}>
                <Button compact mode="text" onPress={markAllRead}>
                  Mark all as read
                </Button>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <NoticeCard
              notice={item}
              unread={!isRead(item)}
              onPress={() => setOpen({ id: item.id, initial: item })}
            />
          )}
          ListEmptyComponent={
            notices.isFetchingNextPage ? undefined : view === 'unread' ? (
              <EmptyState
                icon="check-all"
                message="You're all caught up."
                actionLabel="See all notices"
                onAction={() => setView('all')}
              />
            ) : (
              <EmptyState icon="bell-outline" message="No notices yet." />
            )
          }
          onEndReached={() => {
            if (notices.hasNextPage && !notices.isFetchingNextPage) notices.fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            notices.isFetchingNextPage ? <ActivityIndicator style={styles.footer} /> : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={notices.isRefetching && !notices.isFetchingNextPage}
              onRefresh={() => {
                notices.refetch();
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
      <NoticeSheet notice={open} onDismiss={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingTop: 8, gap: 12 },
  header: { alignItems: 'flex-end', marginBottom: -4 },
  footer: { padding: 16 },
});
