import { Linking, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { useSchool } from '../hooks';

type Props = {
  message: string;
};

// A message plus "contact the office", with a call button when the office phone is known.
export function ContactOffice({ message }: Props) {
  const { data: school } = useSchool();
  const phone = school?.phone;
  return (
    <View style={styles.container}>
      <Text variant="bodyLarge" style={styles.center}>
        {message} Please contact the school office.
      </Text>
      {phone ? (
        <Button icon="phone" mode="outlined" onPress={() => Linking.openURL(`tel:${phone}`)}>
          Call {phone}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, alignItems: 'center' },
  center: { textAlign: 'center' },
});
