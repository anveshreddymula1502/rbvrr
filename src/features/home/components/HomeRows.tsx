import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

export type HomeRow = {
  key: string;
  title: string;
  detail: string;
  dot?: boolean; // unread marker
  onPress: () => void;
};

// A compact card of a few tappable rows (title + one grey line), for the home summary.
export function HomeRows({ rows }: { rows: HomeRow[] }) {
  const { colors } = useTheme();
  return (
    <Panel style={styles.panel}>
      {rows.map((row, i) => (
        <Fragment key={row.key}>
          {i > 0 ? <Divider /> : null}
          <Pressable
            onPress={row.onPress}
            accessibilityRole="button"
            accessibilityLabel={`${row.dot ? 'Unread: ' : ''}${row.title}, ${row.detail}`}
            style={styles.row}
          >
            {row.dot ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
            <View style={styles.text}>
              <Text variant="titleSmall" style={styles.title} numberOfLines={1}>
                {row.title}
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: colors.onSurfaceVariant }}
                numberOfLines={1}
              >
                {row.detail}
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        </Fragment>
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
