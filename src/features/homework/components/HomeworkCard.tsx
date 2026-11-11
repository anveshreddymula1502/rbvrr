import { Icon, useTheme } from 'react-native-paper';

import { DateBadge } from '@/components/DateBadge';
import { ListCard } from '@/components/ListCard';

import type { Homework } from '../api';
import { dueLabel } from '../grouping';

type Props = {
  homework: Homework;
  today: string;
  onPress: () => void;
};

export function HomeworkCard({ homework, today, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <ListCard
      title={homework.title}
      subtitle={homework.subject}
      meta={dueLabel(homework.dueDate, today)}
      left={<DateBadge date={homework.dueDate} />}
      right={
        homework.attachmentPath ? (
          <Icon source="paperclip" size={20} color={colors.onSurfaceVariant} />
        ) : undefined
      }
      onPress={onPress}
    />
  );
}
