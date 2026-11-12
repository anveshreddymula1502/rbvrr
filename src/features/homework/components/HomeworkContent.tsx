import { format } from 'date-fns';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { DetailHeader } from '@/components/DetailHeader';
import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { today } from '@/lib/dates';

import { getHomeworkAttachmentUrl, type Homework } from '../api';
import { dueLabel } from '../grouping';
import { useHomeworkItem, useReadHomework } from '../hooks';

type Props = {
  id: string;
  initial?: Homework; // already loaded (e.g. from the list), so it shows instantly
};

// One piece of homework: subject, title, due date, who gave it, details, attachment.
// Marks it read.
// Used by the homework sheet and the full homework screen.
export function HomeworkContent({ id, initial }: Props) {
  const homework = useHomeworkItem(id, initial);
  const { markRead } = useReadHomework();
  const found = !!homework.data;

  useEffect(() => {
    if (found) markRead(id);
  }, [found, id, markRead]);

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
    <>
      <DetailHeader
        overline={`Homework · ${subject}`}
        title={title}
        details={[
          dueLabel(dueDate, today()),
          author ? `Given by ${author} · ${posted}` : `Given ${posted}`,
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
    </>
  );
}

const styles = StyleSheet.create({
  body: { lineHeight: 26 },
});
