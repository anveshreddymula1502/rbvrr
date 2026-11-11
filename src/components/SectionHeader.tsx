import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

// Small grey label above a group of items, e.g. "TODAY".
export function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Text
      variant="labelMedium"
      accessibilityRole="header"
      style={[styles.title, { color: colors.onSurfaceVariant }]}
    >
      {title.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 8, letterSpacing: 0.8, fontWeight: '600' },
});
