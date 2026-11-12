import { zodResolver } from '@hookform/resolvers/zod';
import { addDays } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { z } from 'zod';

import { AttachmentField } from '@/components/AttachmentField';
import { DateField } from '@/components/DateField';
import { EmptyState } from '@/components/EmptyState';
import { FilterChips } from '@/components/FilterChips';
import { Screen } from '@/components/Screen';
import { parseDate, toDateString, today as getToday } from '@/lib/dates';
import { FileProblem, NO_ATTACHMENT, type AttachmentState } from '@/lib/upload';

import { useSaveHomework } from '../hooks';
import type { MySubject, TeacherHomework } from '../teacherApi';

// Due dates can be set from today up to this many days ahead.
const MAX_DAYS_AHEAD = 60;

const schema = z.object({
  subjectId: z.string().min(1, 'Choose the class and subject'),
  title: z.string().trim().min(1, 'Give the homework a title').max(120, 'Keep the title short'),
  details: z.string().max(2000, 'Keep the details under 2000 letters'),
  dueDate: z.string().min(1, 'Choose the due date'),
});
type Values = z.infer<typeof schema>;

type Props = {
  subjects: MySubject[]; // the teacher's subjects to choose from
  existing?: TeacherHomework; // editing
  preset?: { classId?: string; subjectName?: string }; // opened from a class
};

// Post or edit homework: class and subject, title, details, due date, attachment.
export function HomeworkForm({ subjects, existing, preset }: Props) {
  const { colors } = useTheme();
  const today = getToday();
  const save = useSaveHomework();
  const [attachment, setAttachment] = useState<AttachmentState>(
    existing ? { ...NO_ATTACHMENT, existingPath: existing.attachmentPath } : NO_ATTACHMENT,
  );
  const presetChoices = subjects.filter(
    (s) => s.classId === preset?.classId && (!preset.subjectName || s.name === preset.subjectName),
  );
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      subjectId:
        existing?.subjectId ??
        (presetChoices.length === 1
          ? presetChoices[0].id
          : subjects.length === 1
            ? subjects[0].id
            : ''),
      title: existing?.title ?? '',
      details: existing?.details ?? '',
      dueDate: existing?.dueDate ?? toDateString(addDays(parseDate(today), 1)),
    },
  });

  if (subjects.length === 0) {
    return (
      <EmptyState
        icon="book-off-outline"
        message="You do not teach any subject yet, so there is nothing to post homework for."
      />
    );
  }

  const submit = () =>
    handleSubmit((values) => {
      const subject = subjects.find((s) => s.id === values.subjectId)!;
      save.mutate(
        {
          id: existing?.id,
          input: { ...values, classId: subject.classId },
          attachment,
        },
        { onSuccess: () => router.back() },
      );
    })();

  const saveError =
    save.error instanceof FileProblem
      ? save.error.message
      : save.error
        ? 'Could not save. Check your internet connection and try again; nothing you typed is lost.'
        : null;
  // When editing, an older due date may stay as it is.
  const minDue = existing && existing.dueDate < today ? existing.dueDate : today;

  return (
    <KeyboardAvoidingView
      style={styles.grow}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen contentStyle={styles.form}>
        <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
          Class and subject
        </Text>
        <Controller
          control={control}
          name="subjectId"
          render={({ field: { onChange, value } }) => (
            <FilterChips
              inset={false}
              value={value}
              onChange={onChange}
              options={subjects.map((s) => ({ value: s.id, label: `${s.className} · ${s.name}` }))}
            />
          )}
        />
        {errors.subjectId ? (
          <HelperText type="error" padding="none">
            {errors.subjectId.message}
          </HelperText>
        ) : null}

        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              mode="outlined"
              label="Title"
              accessibilityLabel="Title"
              placeholder="e.g. Fractions worksheet"
              maxLength={120}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={!!errors.title}
            />
          )}
        />
        {errors.title ? (
          <HelperText type="error" padding="none">
            {errors.title.message}
          </HelperText>
        ) : null}

        <Controller
          control={control}
          name="details"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              mode="outlined"
              label="Details (optional)"
              accessibilityLabel="Details"
              multiline
              numberOfLines={4}
              maxLength={2000}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={!!errors.details}
            />
          )}
        />

        <Controller
          control={control}
          name="dueDate"
          render={({ field: { onChange, value } }) => (
            <DateField
              label="Due date"
              value={value}
              onChange={onChange}
              min={minDue}
              max={toDateString(addDays(parseDate(today), MAX_DAYS_AHEAD))}
              today={today}
              error={errors.dueDate?.message}
            />
          )}
        />

        <AttachmentField value={attachment} onChange={setAttachment} disabled={save.isPending} />

        {saveError ? (
          <HelperText type="error" padding="none">
            {saveError}
          </HelperText>
        ) : null}
        <Button
          mode="contained"
          onPress={submit}
          loading={save.isPending}
          disabled={save.isPending}
          style={styles.submit}
        >
          {save.isPending ? 'Saving…' : existing ? 'Save changes' : 'Post homework'}
        </Button>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  form: { gap: 10 },
  submit: { marginTop: 8 },
});
