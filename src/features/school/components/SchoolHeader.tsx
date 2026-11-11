import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { useSchool } from '../hooks';

// School name and town, shown at the top of the login screen.
export function SchoolHeader() {
  const { data: school } = useSchool();
  return (
    <View style={styles.container}>
      <Text variant="displaySmall" style={styles.center}>
        {school?.short_name ?? ' '}
      </Text>
      <Text variant="titleMedium" style={styles.center}>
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
  container: { gap: 4, marginBottom: 32 },
  center: { textAlign: 'center' },
});
