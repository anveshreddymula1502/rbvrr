import { StyleSheet, View } from 'react-native';
import { Badge, Icon, useTheme } from 'react-native-paper';

import { ListCard } from '@/components/ListCard';

import type { Homework } from '../api';
import { dueLabel } from '../grouping';

type Props = {
  homework: Homework;
  today: string;
  unread: boolean;
  onPress: () => void;
};

export function HomeworkCard({ homework, today, unread, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <ListCard
      title={homework.title}
      subtitle={`${homework.subject} · ${dueLabel(homework.dueDate, today)}`}
      left={
        <View style={styles.dot}>
          {unread ? (
            <Badge
              size={10}
              style={{ backgroundColor: colors.primary }}
              accessibilityLabel="Unread"
            />
          ) : null}
        </View>
      }
      right={
        homework.attachmentPath ? (
          <Icon source="paperclip" size={20} color={colors.onSurfaceVariant} />
        ) : (
          <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
        )
      }
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  dot: { width: 10 },
});
