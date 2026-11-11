import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Panel } from './Panel';

type Props = {
  title: string;
  subtitle?: string;
  meta?: string; // small grey line, e.g. "Whole school · 2 days ago"
  left?: ReactNode; // e.g. <DateBadge />
  right?: ReactNode; // e.g. an attachment icon or unread dot
  onPress?: () => void;
};

// The item used in every list (notices, homework, events ...).
export function ListCard({ title, subtitle, meta, left, right, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Panel onPress={onPress} style={styles.row}>
      {left}
      <View style={styles.text}>
        <Text variant="titleSmall" style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodyMedium" numberOfLines={2} style={{ color: colors.onSurfaceVariant }}>
            {subtitle}
          </Text>
        ) : null}
        {meta ? (
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
            {meta}
          </Text>
        ) : null}
      </View>
      {right}
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
