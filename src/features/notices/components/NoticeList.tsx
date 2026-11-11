import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { ActivityIndicator, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { FilterChips } from '@/components/FilterChips';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { useSelectedChild } from '@/features/children/components/ChildProvider';
import { ChildSwitcherBar } from '@/features/children/components/ChildSwitcherBar';

import type { NoticeFilter } from '../api';
import { useNotices, useReadNotices } from '../hooks';
import { NoticeCard } from './NoticeCard';

// All notices for the selected child: newest first, 20 at a time, with filter chips.
export function NoticeList() {
  const { colors } = useTheme();
  const { selected } = useSelectedChild();
  const [filter, setFilter] = useState<NoticeFilter>('all');
  const notices = useNotices(selected.classId, filter);
  const { isRead } = useReadNotices();

  const filters: { value: NoticeFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'school', label: 'School' },
    { value: 'class', label: selected.className },
  ];

  const items = notices.data?.pages.flat() ?? [];

  return (
    <Screen scroll={false}>
      <ChildSwitcherBar />
      <FilterChips options={filters} value={filter} onChange={setFilter} />

      {notices.isPending ? (
        <LoadingView />
      ) : notices.isError ? (
        <ErrorView message="Could not load notices." onRetry={() => notices.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <NoticeCard
              notice={item}
              unread={!isRead(item.id)}
              onPress={() => router.push(`/parent/notice/${item.id}`)}
            />
          )}
          ListEmptyComponent={<EmptyState icon="bell-outline" message="No notices yet." />}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingTop: 8, gap: 12 },
  footer: { padding: 16 },
});
