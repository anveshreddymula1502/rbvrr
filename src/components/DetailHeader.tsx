import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

type Props = {
  overline: string; // small blue label above the title, e.g. "Whole school" or "Mathematics"
  title: string;
  details: string[]; // grey lines under the title, e.g. the date and who posted it
};

// The top of a detail screen: label, title, grey details, then a hairline.
export function DetailHeader({ overline, title, details }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      <Text variant="labelMedium" style={[styles.overline, { color: colors.primary }]}>
        {overline.toUpperCase()}
      </Text>
      <Text variant="headlineSmall" accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {details.map((line) => (
        <Text key={line} variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {line}
        </Text>
      ))}
      <Divider style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4 },
  overline: { letterSpacing: 0.8, fontWeight: '600' },
  title: { fontWeight: '600', marginBottom: 4 },
  divider: { marginTop: 12 },
});
