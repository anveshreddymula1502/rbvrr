import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Menu, Text, useTheme } from 'react-native-paper';

import { InitialsAvatar } from '@/components/InitialsAvatar';

import { useSelectedChild } from './ChildProvider';

// Sits in the header in place of the page title: whose details the app is showing.
// With several children it opens a menu to switch; with one child it is just a label.
export function ChildSwitcher() {
  const { colors } = useTheme();
  const { children, selected, select } = useSelectedChild();
  const [open, setOpen] = useState(false);
  const several = children.length > 1;

  const label = (
    <View style={styles.row}>
      <InitialsAvatar name={selected.fullName} size={32} />
      <View>
        <View style={styles.nameRow}>
          <Text variant="titleMedium" style={styles.name} numberOfLines={1}>
            {selected.fullName}
          </Text>
          {several ? (
            <Icon source="chevron-down" size={20} color={colors.onSurfaceVariant} />
          ) : null}
        </View>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {selected.className}
        </Text>
      </View>
    </View>
  );

  if (!several) {
    return (
      <View accessible accessibilityLabel={`${selected.fullName}, ${selected.className}`}>
        {label}
      </View>
    );
  }

  return (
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
          hitSlop={8}
        >
          {label}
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
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  name: { fontWeight: '600', lineHeight: 20 },
});
