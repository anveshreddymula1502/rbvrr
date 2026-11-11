import { format } from 'date-fns';
import { Text, useTheme } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { today } from '@/lib/dates';

import { getHomeworkAttachmentUrl } from '../api';
import { dueLabel } from '../grouping';
import { useHomeworkItem } from '../hooks';

export function HomeworkDetail({ id }: { id: string }) {
  const { colors } = useTheme();
  const homework = useHomeworkItem(id);

  if (homework.isPending) return <LoadingView />;
  if (homework.isError) {
    return <ErrorView message="Could not load this homework." onRetry={() => homework.refetch()} />;
  }
  if (!homework.data) {
    return <EmptyState icon="book-off-outline" message="This homework is no longer available." />;
  }

  const { title, subject, dueDate, details, author, createdAt, attachmentPath } = homework.data;
  const posted = [author, format(new Date(createdAt), 'd MMM yyyy')].filter(Boolean).join(' · ');

  return (
    <Screen refreshing={homework.isRefetching} onRefresh={() => homework.refetch()}>
      <Text variant="headlineSmall" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="titleMedium" style={{ color: colors.primary }}>
        {subject} · {dueLabel(dueDate, today())}
      </Text>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        Posted by {posted}
      </Text>
      {details ? (
        <Text variant="bodyLarge" selectable>
          {details}
        </Text>
      ) : null}
      {attachmentPath ? (
        <AttachmentLink
          path={attachmentPath}
          getUrl={getHomeworkAttachmentUrl}
          label="Open attachment"
        />
      ) : null}
    </Screen>
  );
}
