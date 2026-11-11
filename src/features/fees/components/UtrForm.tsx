import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { z } from 'zod';

import { UTR_PATTERN } from '@/lib/upi';

import { DuplicateUtrError } from '../claims';

const schema = z.object({
  utr: z.string().regex(UTR_PATTERN, 'Enter the 12-digit UPI reference number'),
});

type Props = {
  onSubmit: (utr: string) => void;
  submitting: boolean;
  error: unknown;
};

// "Already paid?" Asks for the UTR so the office can find the payment in the bank statement.
export function UtrForm({ onSubmit, submitting, error }: Props) {
  const { colors } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ utr: string }>({ resolver: zodResolver(schema), defaultValues: { utr: '' } });

  const submit = () => handleSubmit(({ utr }) => onSubmit(utr))();
  const serverError =
    error instanceof DuplicateUtrError
      ? error.message
      : error
        ? 'Could not submit. Check your internet connection and try again.'
        : null;

  return (
    <>
      <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
        After paying, enter the UPI reference number (UTR) shown in your UPI app. The school office
        will check it and send you a receipt here.
      </Text>
      <Controller
        control={control}
        name="utr"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            mode="outlined"
            label="UPI reference number (12 digits)"
            accessibilityLabel="UPI reference number"
            keyboardType="number-pad"
            maxLength={12}
            value={value}
            onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 12))}
            onBlur={onBlur}
            onSubmitEditing={submit}
            error={!!errors.utr}
          />
        )}
      />
      <HelperText type="error" visible={!!errors.utr || !!serverError}>
        {errors.utr?.message ?? serverError ?? ''}
      </HelperText>
      <Button mode="outlined" onPress={submit} loading={submitting} disabled={submitting}>
        {"I've paid, submit for confirmation"}
      </Button>
    </>
  );
}
