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

type Props = {
  icon: string; // what kind of thing these rows are: homework, notice, event
  kind: string; // the same, in words, for screen readers
  rows: HomeRow[];
};

// A compact card of a few tappable rows for the home summary. Every row carries an icon
// for its kind, so homework, notices and events are told apart at a glance.
export function HomeRows({ icon, kind, rows }: Props) {
  const { colors } = useTheme();
  return (
    <Panel style={styles.panel}>
      {rows.map((row, i) => (
        <Fragment key={row.key}>
          {i > 0 ? <Divider /> : null}
          <Pressable
            onPress={row.onPress}
            accessibilityRole="button"
            accessibilityLabel={`${row.dot ? 'Unread ' : ''}${kind}: ${row.title}, ${row.detail}`}
            style={styles.row}
          >
            <View style={[styles.iconBox, { backgroundColor: colors.primaryContainer }]}>
              <Icon source={icon} size={20} color={colors.primary} />
              {row.dot ? (
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: colors.primary, borderColor: colors.elevation.level1 },
                  ]}
                />
              ) : null}
            </View>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
