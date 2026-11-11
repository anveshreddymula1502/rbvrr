import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Menu, Text, useTheme } from 'react-native-paper';

import { InitialsAvatar } from '@/components/InitialsAvatar';

import type { Child } from '../api';
import { useSelectedChild } from './ChildProvider';

// "Class 5-A · Roll 1" (roll number only when the school has set one)
const classAndRoll = (child: Child, rollLabel = 'Roll') =>
  child.rollNo ? `${child.className} · ${rollLabel} ${child.rollNo}` : child.className;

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
          {classAndRoll(selected)}
        </Text>
      </View>
    </View>
  );

  if (!several) {
    return (
      <View accessible accessibilityLabel={`${selected.fullName}, ${classAndRoll(selected)}`}>
        {label}
      </View>
    );
  }

  return (
    <Menu
      visible={open}
      onDismiss={() => setOpen(false)}
      anchorPosition="bottom"
      contentStyle={[styles.menu, { backgroundColor: colors.background }]}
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
      <Text variant="labelMedium" style={[styles.menuTitle, { color: colors.onSurfaceVariant }]}>
        YOUR CHILDREN
      </Text>
      {children.map((child) => {
        const current = child.id === selected.id;
        return (
          <Pressable
            key={child.id}
            onPress={() => {
              select(child.id);
              setOpen(false);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: current }}
            accessibilityLabel={`${child.fullName}, ${child.className}, roll number ${child.rollNo ?? 'not set'}, admission number ${child.admissionNo}`}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: current
                  ? colors.primaryContainer
                  : pressed
                    ? colors.surfaceVariant
                    : 'transparent',
              },
            ]}
          >
            <InitialsAvatar
              name={child.fullName}
              size={40}
              background={current ? colors.background : undefined}
            />
            <View style={styles.optionText}>
              <Text variant="titleSmall" style={styles.name} numberOfLines={1}>
                {child.fullName}
              </Text>
              <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                {classAndRoll(child, 'Roll no.')}
              </Text>
              <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                Admission no. {child.admissionNo}
              </Text>
            </View>
            {current ? <Icon source="check-circle" size={22} color={colors.primary} /> : null}
          </Pressable>
        );
      })}
    </Menu>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  name: { fontWeight: '600', lineHeight: 20 },
  menu: { minWidth: 290, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 8 },
  menuTitle: { letterSpacing: 0.8, fontWeight: '600', paddingHorizontal: 8, paddingBottom: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    marginBottom: 2,
  },
  optionText: { flex: 1, gap: 1 },
});
