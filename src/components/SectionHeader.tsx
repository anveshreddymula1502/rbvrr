import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

type Props = {
  title: string;
  // Optional link on the right, e.g. "See all".
  action?: { label: string; onPress: () => void };
};

// Small grey label above a group of items, e.g. "TODAY".
export function SectionHeader({ title, action }: Props) {
  const { colors } = useTheme();
  const label = (
    <Text
      variant="labelMedium"
      accessibilityRole="header"
      style={[styles.title, { color: colors.onSurfaceVariant }]}
    >
      {title.toUpperCase()}
    </Text>
  );
  if (!action) return label;
  return (
    <View style={styles.row}>
      {label}
      <Button compact mode="text" onPress={action.onPress} style={styles.action}>
        {action.label}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 8, letterSpacing: 0.8, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  action: { marginBottom: -6, marginRight: -8 },
});
