import { format, startOfMonth } from 'date-fns';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { HelperText, Icon, Text, useTheme } from 'react-native-paper';

import { parseDate } from '@/lib/dates';

import { BottomSheet } from './BottomSheet';
import { MonthCalendar } from './MonthCalendar';

type Props = {
  label: string; // e.g. "Due date"
  value: string; // yyyy-MM-dd
  onChange: (date: string) => void;
  min: string; // earliest day that can be picked
  max: string; // latest day
  today: string;
  error?: string;
  disabled?: boolean;
};

// A date shown like a form field; tapping it opens the month calendar in a sheet.
export function DateField({ label, value, onChange, min, max, today, error, disabled }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(parseDate(value || today)));

  return (
    <View>
      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? format(parseDate(value), 'EEEE, d MMMM') : 'not chosen'}. Change`}
        style={[
          styles.field,
          {
            borderColor: error ? colors.error : colors.outline,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Icon source="calendar" size={20} color={colors.onSurfaceVariant} />
        <View style={styles.grow}>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
            {label}
          </Text>
          <Text variant="bodyLarge">
            {value ? format(parseDate(value), 'EEE, d MMM yyyy') : 'Choose a day'}
          </Text>
        </View>
        <Icon source="chevron-down" size={20} color={colors.onSurfaceVariant} />
      </Pressable>
      {error ? <HelperText type="error">{error}</HelperText> : null}

      <BottomSheet visible={open} onDismiss={() => setOpen(false)}>
        <Text variant="titleMedium" style={styles.bold}>
          {label}
        </Text>
        <MonthCalendar
          month={month}
          onMonthChange={(m) => setMonth(startOfMonth(m))}
          selectedDate={value}
          onSelectDate={(day) => {
            onChange(day);
            setOpen(false);
          }}
          today={today}
          isDisabled={(day) => day < min || day > max}
          minMonth={parseDate(min)}
          maxMonth={parseDate(max)}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  grow: { flex: 1 },
  bold: { fontWeight: '600' },
});
