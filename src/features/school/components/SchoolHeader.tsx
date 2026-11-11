import { Image, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { schoolLogo } from '@/theme';

import { useSchool } from '../hooks';

// School seal, name and town, shown at the top of the login screen.
export function SchoolHeader() {
  const { colors } = useTheme();
  const { data: school } = useSchool();
  return (
    <View style={styles.container}>
      <Image
        source={schoolLogo}
        style={styles.logo}
        accessibilityRole="image"
        accessibilityLabel="School logo"
      />
      <Text variant="titleMedium" style={[styles.center, styles.name]}>
        {school?.name ?? ' '}
      </Text>
      {school?.address ? (
        <Text variant="bodySmall" style={[styles.center, { color: colors.onSurfaceVariant }]}>
          {school.address}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4, marginBottom: 40, alignItems: 'center' },
  logo: { width: 96, height: 96, marginBottom: 12 },
  center: { textAlign: 'center' },
  name: { fontWeight: '600' },
});
