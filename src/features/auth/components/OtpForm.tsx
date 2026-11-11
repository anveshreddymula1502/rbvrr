import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, useTheme } from 'react-native-paper';

import { authErrorMessage } from '../errors';
import { useCountdown, useSendOtp, useVerifyOtp } from '../hooks';
import { otpFormSchema, type OtpForm as OtpFormValues } from '../phone';
import { AuthScreen } from './AuthScreen';
import { OtpBoxes } from './OtpBoxes';

const RESEND_AFTER_SECONDS = 30;

type Props = {
  mobile: string; // 10 digits
};

// 9000000021 -> "+91 90000 00021"
const formatMobile = (mobile: string) => `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;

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
  const message = errors.code?.message ?? (error ? authErrorMessage(error) : '');

  return (
    <AuthScreen>
      <Text variant="headlineSmall" style={styles.heading}>
        Verify your number
      </Text>
      <View style={styles.sentTo}>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          Enter the 6-digit code sent to {formatMobile(mobile)}.
        </Text>
        <Text
          variant="bodyMedium"
          onPress={() => router.back()}
          accessibilityRole="button"
          style={[styles.link, { color: colors.primary }]}
        >
          Change number
        </Text>
      </View>

      <Controller
        control={control}
        name="code"
        render={({ field: { onChange, value } }) => (
          <OtpBoxes
            value={value}
            onChange={(code) => {
              verify.reset();
              onChange(code);
            }}
            // All 6 digits in: verify straight away.
            onComplete={(code) => verify.mutate({ mobile, code })}
            error={!!message}
          />
        )}
      />
      <HelperText type="error" visible={!!message}>
        {message}
      </HelperText>

      <Button
        mode="contained"
        onPress={onSubmit}
        loading={verify.isPending}
        disabled={verify.isPending}
        contentStyle={styles.buttonContent}
      >
        Verify and log in
      </Button>

      <View style={styles.resend}>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          Didn&apos;t get the code?
        </Text>
        {countdown.secondsLeft > 0 ? (
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            Resend in 0:{String(countdown.secondsLeft).padStart(2, '0')}
          </Text>
        ) : (
          <Text
            variant="bodyMedium"
            onPress={resend.isPending ? undefined : onResend}
            accessibilityRole="button"
            style={[styles.link, { color: colors.primary }]}
          >
            {resend.isPending ? 'Sending…' : 'Resend code'}
          </Text>
        )}
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  heading: { fontWeight: '700' },
  sentTo: { marginBottom: 20, gap: 2 },
  link: { fontWeight: '600' },
  buttonContent: { height: 52 },
  resend: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 16 },
});
