import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { z } from 'zod';

import { AttachmentField } from '@/components/AttachmentField';
import { FilterChips } from '@/components/FilterChips';
import { Screen } from '@/components/Screen';
import { FileProblem, NO_ATTACHMENT, type AttachmentState } from '@/lib/upload';

import { useSaveNotice } from '../hooks';
import type { TeacherNotice } from '../teacherApi';

const schema = z.object({
  classId: z.string().min(1, 'Choose the class'),
  title: z.string().trim().min(1, 'Give the notice a title').max(120, 'Keep the title short'),
  body: z.string().max(3000, 'Keep the notice under 3000 letters'),
});
type Values = z.infer<typeof schema>;

type Props = {
  classes: { id: string; name: string }[]; // classes the teacher teaches
  existing?: TeacherNotice; // editing
  presetClassId?: string; // opened from a class
};

// Post or edit a notice for one class: class, title, message, attachment.
// School-wide notices come from the office (admin panel).
export function NoticeForm({ classes, existing, presetClassId }: Props) {
  const { colors } = useTheme();
  const save = useSaveNotice();
  const [attachment, setAttachment] = useState<AttachmentState>(
    existing ? { ...NO_ATTACHMENT, existingPath: existing.attachmentPath } : NO_ATTACHMENT,
  );
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      classId:
        existing?.classId ??
        (classes.some((c) => c.id === presetClassId)
          ? presetClassId
          : classes.length === 1
            ? classes[0].id
            : ''),
      title: existing?.title ?? '',
      body: existing?.body ?? '',
    },
  });

  const submit = () =>
    handleSubmit((values) =>
      save.mutate(
        { id: existing?.id, input: values, attachment },
        { onSuccess: () => router.back() },
      ),
    )();

  const saveError =
    save.error instanceof FileProblem
      ? save.error.message
      : save.error
        ? 'Could not save. Check your internet connection and try again; nothing you typed is lost.'
        : null;

  return (
    <KeyboardAvoidingView
      style={styles.grow}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen contentStyle={styles.form}>
        <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
          For parents of
        </Text>
        <Controller
          control={control}
          name="classId"
          render={({ field: { onChange, value } }) => (
            <FilterChips
              inset={false}
              value={value}
              onChange={onChange}
              options={classes.map((c) => ({ value: c.id, label: c.name }))}
            />
          )}
        />
        {errors.classId ? (
          <HelperText type="error" padding="none">
            {errors.classId.message}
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
              placeholder="e.g. Science project"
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
          name="body"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              mode="outlined"
              label="Message"
              accessibilityLabel="Message"
              multiline
              numberOfLines={6}
              maxLength={3000}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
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
          {save.isPending ? 'Saving…' : existing ? 'Save changes' : 'Post notice'}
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
