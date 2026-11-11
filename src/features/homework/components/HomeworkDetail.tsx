import { format } from 'date-fns';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { DetailHeader } from '@/components/DetailHeader';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';
import { today } from '@/lib/dates';

import { getHomeworkAttachmentUrl } from '../api';
import { dueLabel } from '../grouping';
import { useHomeworkItem } from '../hooks';

export function HomeworkDetail({ id }: { id: string }) {
  const homework = useHomeworkItem(id);

  if (homework.isPending) return <LoadingView />;
  if (homework.isError) {
    return <ErrorView message="Could not load this homework." onRetry={() => homework.refetch()} />;
  }
  if (!homework.data) {
    return <EmptyState icon="book-off-outline" message="This homework is no longer available." />;
  }

  const { title, subject, dueDate, details, author, createdAt, attachmentPath } = homework.data;
  const posted = format(new Date(createdAt), 'd MMM yyyy');

  return (
    <Screen refreshing={homework.isRefetching} onRefresh={() => homework.refetch()}>
      <DetailHeader
        overline={subject}
        title={title}
        details={[
          dueLabel(dueDate, today()),
          author ? `Posted by ${author} · ${posted}` : `Posted ${posted}`,
        ]}
      />
      {details ? (
        <Text variant="bodyLarge" selectable style={styles.body}>
          {details}
        </Text>
      ) : null}
      {attachmentPath ? (
        <AttachmentLink path={attachmentPath} getUrl={getHomeworkAttachmentUrl} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { lineHeight: 26 },
});
