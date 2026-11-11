import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

type Props = {
  title: string;
  subtitle?: string;
  meta?: string; // small grey line, e.g. "Posted by K. Lakshmi"
  left?: ReactNode; // e.g. <DateBadge />
  right?: ReactNode; // e.g. an attachment icon or unread dot
  onPress?: () => void;
};

// The card used for every list item (notices, homework, events ...).
export function ListCard({ title, subtitle, meta, left, right, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Card mode="elevated" onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}>
      <Card.Content style={styles.row}>
        {left}
        <View style={styles.text}>
          <Text variant="titleMedium">{title}</Text>
          {subtitle ? (
            <Text variant="bodyMedium" numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
          {meta ? (
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
              {meta}
            </Text>
          ) : null}
        </View>
        {right}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
});
