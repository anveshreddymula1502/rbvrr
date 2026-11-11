import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Menu, Text, useTheme } from 'react-native-paper';

import { useSelectedChild } from './ChildProvider';

// Whose details the screen shows. With several children it is a small pill that opens a
// menu; with one child it is just a quiet label.
export function ChildSwitcher() {
  const { colors } = useTheme();
  const { children, selected, select } = useSelectedChild();
  const [open, setOpen] = useState(false);
  const label = `${selected.fullName} · ${selected.className}`;

  if (children.length === 1) {
    return (
      <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
        {label}
      </Text>
    );
  }

  return (
    <View style={styles.row}>
      <Menu
        visible={open}
        onDismiss={() => setOpen(false)}
        anchorPosition="bottom"
        contentStyle={{ backgroundColor: colors.background }}
        anchor={
          <Pressable
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Showing ${selected.fullName}, ${selected.className}. Change child`}
            style={[styles.pill, { borderColor: colors.outlineVariant }]}
          >
            <Text variant="labelLarge">{label}</Text>
            <Icon source="chevron-down" size={18} color={colors.onSurfaceVariant} />
          </Pressable>
        }
      >
        {children.map((child) => (
          <Menu.Item
            key={child.id}
            title={`${child.fullName} · ${child.className}`}
            trailingIcon={child.id === selected.id ? 'check' : undefined}
            accessibilityLabel={`${child.fullName}, ${child.className}`}
            accessibilityState={{ selected: child.id === selected.id }}
            onPress={() => {
              select(child.id);
              setOpen(false);
            }}
          />
        ))}
      </Menu>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
