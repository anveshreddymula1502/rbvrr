import { formatDistanceToNow } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Badge, Icon, useTheme } from 'react-native-paper';

import { ListCard } from '@/components/ListCard';

import type { Notice } from '../api';

type Props = {
  notice: Notice;
  unread: boolean;
  onPress: () => void;
};

export function NoticeCard({ notice, unread, onPress }: Props) {
  const { colors } = useTheme();
  const when = formatDistanceToNow(new Date(notice.createdAt), { addSuffix: true });
  return (
    <ListCard
      title={notice.title}
      subtitle={notice.body}
      meta={`${notice.audienceLabel} · ${when}`}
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
        notice.attachmentPath ? (
          <Icon source="paperclip" size={20} color={colors.onSurfaceVariant} />
        ) : undefined
      }
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  dot: { width: 10 },
});
