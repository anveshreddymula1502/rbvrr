import { StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export function SectionHeader({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <Text
      variant="titleSmall"
      accessibilityRole="header"
      style={[styles.title, { color: colors.primary }]}
    >
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 8 },
});
