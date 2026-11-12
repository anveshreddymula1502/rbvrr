import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from '@/components/Panel';

type Props = {
  icon: string;
  title: string;
  detail: string;
  // Highlights a task that still needs doing.
  todo?: boolean;
  onPress?: () => void;
};

// One line on the teacher's Home: an icon, what it is, and a short detail.
export function TaskCard({ icon, title, detail, todo = false, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Panel
      style={styles.row}
      onPress={onPress}
      accessibilityLabel={onPress ? `${title}, ${detail}` : undefined}
    >
      <View
        style={[
          styles.iconBox,
          { backgroundColor: todo ? colors.primaryContainer : colors.surfaceVariant },
        ]}
      >
        <Icon source={icon} size={20} color={todo ? colors.primary : colors.onSurfaceVariant} />
      </View>
      <View style={styles.text}>
        <Text
          variant="titleSmall"
          style={[styles.title, todo && { color: colors.primary }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }} numberOfLines={2}>
          {detail}
        </Text>
      </View>
      {onPress ? <Icon source="chevron-right" size={20} color={colors.onSurfaceVariant} /> : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
});
