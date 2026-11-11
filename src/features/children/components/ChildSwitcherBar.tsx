import { StyleSheet, View } from 'react-native';

import { ChildSwitcher } from './ChildSwitcher';

// The child switcher padded for the top of a full-width list screen (notices, homework).
export function ChildSwitcherBar() {
  return (
    <View style={styles.bar}>
      <ChildSwitcher />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingHorizontal: 16, paddingTop: 16, gap: 8 },
});
