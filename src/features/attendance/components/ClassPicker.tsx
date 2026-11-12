import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Menu, Text, useTheme } from 'react-native-paper';

import type { ClassInfo } from '../api';

type Props = {
  classes: ClassInfo[];
  selected: ClassInfo;
  onSelect: (id: string) => void;
};

// Above the register: which class is being marked. With several classes it opens a
// menu to switch; with one it is just a label.
export function ClassPicker({ classes, selected, onSelect }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const several = classes.length > 1;

  const label = (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.elevation.level1, borderColor: colors.outlineVariant },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.primaryContainer }]}>
        <Icon source="google-classroom" size={20} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
          Marking attendance for
        </Text>
        <Text variant="titleMedium" style={styles.bold} numberOfLines={1}>
          {selected.name}
        </Text>
      </View>
      {several ? (
        <>
          <Text variant="labelLarge" style={{ color: colors.primary }}>
            Change
          </Text>
          <Icon source="chevron-down" size={20} color={colors.primary} />
        </>
      ) : null}
    </View>
  );

  if (!several) {
    return (
      <View accessible accessibilityLabel={`Marking attendance for ${selected.name}`}>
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
          accessibilityLabel={`Marking attendance for ${selected.name}. Change class`}
        >
          {label}
        </Pressable>
      }
    >
      {classes.map((c) => {
        const current = c.id === selected.id;
        return (
          <Pressable
            key={c.id}
            onPress={() => {
              setOpen(false);
              onSelect(c.id);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: current }}
            accessibilityLabel={c.name}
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
            <Text variant="titleSmall" style={[styles.bold, styles.text]}>
              {c.name}
            </Text>
            {current ? <Icon source="check-circle" size={22} color={colors.primary} /> : null}
          </Pressable>
        );
      })}
    </Menu>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  bold: { fontWeight: '600' },
  menu: { minWidth: 240, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    marginBottom: 2,
  },
});
