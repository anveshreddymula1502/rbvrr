import { format } from 'date-fns';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { DetailHeader } from '@/components/DetailHeader';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';

import { getNoticeAttachmentUrl } from '../api';
import { useNotice, useReadNotices } from '../hooks';

export function NoticeDetail({ id }: { id: string }) {
  const notice = useNotice(id);
  const { markRead } = useReadNotices();
  const found = !!notice.data;

  useEffect(() => {
    if (found) markRead(id);
  }, [found, id, markRead]);

  if (notice.isPending) return <LoadingView />;
  if (notice.isError) {
    return <ErrorView message="Could not load this notice." onRetry={() => notice.refetch()} />;
  }
  if (!notice.data) {
    return <EmptyState icon="bell-off-outline" message="This notice is no longer available." />;
  }

  const { title, body, createdAt, audienceLabel, author, attachmentPath } = notice.data;
  const posted = format(new Date(createdAt), 'EEE, d MMM yyyy · h:mm a');

  return (
    <Screen refreshing={notice.isRefetching} onRefresh={() => notice.refetch()}>
      <DetailHeader
        overline={audienceLabel}
        title={title}
        details={author ? [posted, `Posted by ${author}`] : [posted]}
      />
      <Text variant="bodyLarge" selectable style={styles.body}>
        {body}
      </Text>
      {attachmentPath ? (
        <AttachmentLink path={attachmentPath} getUrl={getNoticeAttachmentUrl} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { lineHeight: 26 },
});
