import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { authErrorMessage } from '../errors';
import { useCountdown, useSendOtp, useVerifyOtp } from '../hooks';
import { otpFormSchema, type OtpForm as OtpFormValues } from '../phone';

const RESEND_AFTER_SECONDS = 30;

type Props = {
  mobile: string; // 10 digits
};

export function OtpForm({ mobile }: Props) {
  const { colors } = useTheme();
  const verify = useVerifyOtp();
  const resend = useSendOtp();
  const countdown = useCountdown(RESEND_AFTER_SECONDS);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormValues>({ resolver: zodResolver(otpFormSchema), defaultValues: { code: '' } });

  const onSubmit = () => handleSubmit(({ code }) => verify.mutate({ mobile, code }))();

  const onResend = () => {
    verify.reset();
    resend.mutate(mobile, { onSuccess: countdown.restart });
  };

  const error = verify.error ?? resend.error;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text variant="headlineSmall" style={styles.heading}>
        Enter the code
      </Text>
      <Text variant="bodyMedium" style={[styles.hint, { color: colors.onSurfaceVariant }]}>
        We sent a 6-digit code by SMS to +91 {mobile}.
      </Text>
      <Controller
        control={control}
        name="code"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            mode="outlined"
            label="Code"
            accessibilityLabel="6-digit code"
            keyboardType="number-pad"
            autoComplete="sms-otp"
            textContentType="oneTimeCode"
            maxLength={6}
            autoFocus
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onSubmitEditing={onSubmit}
            error={!!errors.code}
            style={styles.codeInput}
          />
        )}
      />
      <HelperText type="error" visible={!!errors.code || !!error}>
        {errors.code?.message ?? (error ? authErrorMessage(error) : '')}
      </HelperText>

      <Button
        mode="contained"
        onPress={onSubmit}
        loading={verify.isPending}
        disabled={verify.isPending}
        style={styles.button}
        contentStyle={styles.buttonContent}
      >
        Verify and log in
      </Button>
      <Button
        mode="text"
        onPress={onResend}
        loading={resend.isPending}
        disabled={countdown.secondsLeft > 0 || resend.isPending}
      >
        {countdown.secondsLeft > 0 ? `Resend code in ${countdown.secondsLeft}s` : 'Resend code'}
      </Button>
      <Button mode="text" onPress={() => router.back()}>
        Change number
      </Button>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 4,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  heading: { fontWeight: '600' },
  hint: { marginBottom: 12 },
  codeInput: { fontSize: 24, letterSpacing: 8 },
  button: { marginTop: 8 },
  buttonContent: { height: 48 },
});
