import { format } from 'date-fns';
import { useEffect } from 'react';
import { Text, useTheme } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';

import { getNoticeAttachmentUrl } from '../api';
import { useNotice, useReadNotices } from '../hooks';

export function NoticeDetail({ id }: { id: string }) {
  const { colors } = useTheme();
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
  const meta = [audienceLabel, format(new Date(createdAt), 'd MMM yyyy, h:mm a'), author]
    .filter(Boolean)
    .join(' · ');

  return (
    <Screen refreshing={notice.isRefetching} onRefresh={() => notice.refetch()}>
      <Text variant="headlineSmall" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        {meta}
      </Text>
      <Text variant="bodyLarge" selectable>
        {body}
      </Text>
      {attachmentPath ? (
        <AttachmentLink
          path={attachmentPath}
          getUrl={getNoticeAttachmentUrl}
          label="Open attachment"
        />
      ) : null}
    </Screen>
  );
}
