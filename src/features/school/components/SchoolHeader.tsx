import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { schoolLogo } from '@/theme';

import { useSchool } from '../hooks';

// School seal, name and town, shown at the top of the login screen.
export function SchoolHeader() {
  const { data: school } = useSchool();
  return (
    <View style={styles.container}>
      <Image
        source={schoolLogo}
        style={styles.logo}
        accessibilityRole="image"
        accessibilityLabel="School logo"
      />
      <Text variant="titleLarge" style={styles.center}>
        {school?.name ?? ' '}
      </Text>
      {school?.address ? (
        <Text variant="bodyMedium" style={styles.center}>
          {school.address}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8, marginBottom: 32, alignItems: 'center' },
  logo: { width: 140, height: 140 },
  center: { textAlign: 'center' },
});
