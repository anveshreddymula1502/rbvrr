import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { ContactOffice } from '@/features/school/components/ContactOffice';
import { SchoolHeader } from '@/features/school/components/SchoolHeader';

import { authErrorMessage, NotRegisteredError } from '../errors';
import { useSendOtp } from '../hooks';
import { digitsOnly, phoneFormSchema, type PhoneForm } from '../phone';

export function LoginForm() {
  const { colors } = useTheme();
  const sendOtp = useSendOtp();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneForm>({ resolver: zodResolver(phoneFormSchema), defaultValues: { phone: '' } });

  const onSubmit = () =>
    handleSubmit(({ phone }) => {
      sendOtp.mutate(phone, {
        onSuccess: () => router.push({ pathname: '/verify-otp', params: { phone } }),
      });
    })();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <SchoolHeader />
      <Text variant="titleMedium">Log in with your mobile number</Text>
      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            mode="outlined"
            label="Mobile number"
            accessibilityLabel="Mobile number"
            left={<TextInput.Affix text="+91" />}
            keyboardType="number-pad"
            autoComplete="tel-national"
            textContentType="telephoneNumber"
            maxLength={10}
            value={value}
            onChangeText={(text) => {
              sendOtp.reset();
              onChange(digitsOnly(text).slice(0, 10));
            }}
            onBlur={onBlur}
            onSubmitEditing={onSubmit}
            error={!!errors.phone}
          />
        )}
      />
      <HelperText type="error" visible={!!errors.phone}>
        {errors.phone?.message}
      </HelperText>

      {sendOtp.error instanceof NotRegisteredError ? (
        <ContactOffice message={sendOtp.error.message} />
      ) : sendOtp.error ? (
        <HelperText type="error">{authErrorMessage(sendOtp.error)}</HelperText>
      ) : null}

      <Button
        mode="contained"
        onPress={onSubmit}
        loading={sendOtp.isPending}
        disabled={sendOtp.isPending}
        style={styles.button}
      >
        Send OTP
      </Button>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 8 },
  button: { marginTop: 8 },
});
