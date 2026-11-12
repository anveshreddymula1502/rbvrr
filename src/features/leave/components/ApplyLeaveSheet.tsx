import { zodResolver } from '@hookform/resolvers/zod';
import { startOfMonth } from 'date-fns';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { z } from 'zod';

import { BottomSheet } from '@/components/BottomSheet';
import { MonthCalendar } from '@/components/MonthCalendar';
import { parseDate, today as getToday } from '@/lib/dates';

import { LeaveOverlapError } from '../api';
import { daysBetween, lastApplicableDay, pickDay, rangeText, type DateRange } from '../days';
import { useApplyLeave } from '../hooks';

const schema = z.object({
  reason: z.string().trim().min(1, 'Write a short reason').max(500, 'Keep it under 500 letters'),
});

type Props = {
  visible: boolean;
  studentId: string;
  childName: string;
  onDismiss: () => void;
};

// Apply for leave: tap the first and last day on the calendar, add a reason, send.
export function ApplyLeaveSheet({ visible, studentId, childName, onDismiss }: Props) {
  const { colors } = useTheme();
  const today = getToday();
  const [month, setMonth] = useState(() => startOfMonth(parseDate(today)));
  const [range, setRange] = useState<DateRange>(null);
  const apply = useApplyLeave();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ reason: string }>({ resolver: zodResolver(schema), defaultValues: { reason: '' } });

  const close = () => {
    setRange(null);
    reset();
    apply.reset();
    onDismiss();
  };
  const submit = () =>
    handleSubmit(({ reason }) => {
      if (!range) return;
      apply.mutate(
        { studentId, fromDate: range.from, toDate: range.to, reason },
        { onSuccess: close },
      );
    })();

  const picked = Object.fromEntries(
    range
      ? daysBetween(range.from, range.to).map((d) => [
          d,
          { fill: colors.primaryContainer, text: colors.primary },
        ])
      : [],
  );
  const serverError =
    apply.error instanceof LeaveOverlapError
      ? apply.error.message
      : apply.error
        ? 'Could not send. Check your internet connection and try again.'
        : null;

  return (
    <BottomSheet visible={visible} onDismiss={close}>
      <Text variant="titleLarge" style={styles.bold}>
        Apply for leave for {childName}
      </Text>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        Tap the first day, then the last day. Today or later only; for a day already missed, the
        child is simply marked absent.
      </Text>
      <MonthCalendar
        month={month}
        onMonthChange={(m) => setMonth(startOfMonth(m))}
        selectedDate={range?.to ?? ''}
        onSelectDate={(day) => setRange((r) => pickDay(r, day, today))}
        today={today}
        dayColors={picked}
        isDisabled={(day) => day < today || day > lastApplicableDay(today)}
        minMonth={parseDate(today)}
        maxMonth={parseDate(lastApplicableDay(today))}
      />
      <Text variant="titleSmall" style={styles.center} accessibilityLiveRegion="polite">
        {range ? rangeText(range.from, range.to) : 'No days chosen yet'}
      </Text>
      <Controller
        control={control}
        name="reason"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            mode="outlined"
            label="Reason"
            accessibilityLabel="Reason for leave"
            multiline
            maxLength={500}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={!!errors.reason}
          />
        )}
      />
      <HelperText type="error" visible={!!errors.reason || !!serverError}>
        {errors.reason?.message ?? serverError ?? ''}
      </HelperText>
      <Button
        mode="contained"
        onPress={submit}
        loading={apply.isPending}
        disabled={!range || apply.isPending}
      >
        Send to class teacher
      </Button>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '600' },
  center: { textAlign: 'center' },
});
