import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Icon, Text, TextInput, useTheme } from 'react-native-paper';

import { ContactOffice } from '@/features/school/components/ContactOffice';

import { authErrorMessage, NotRegisteredError } from '../errors';
import { useSendOtp } from '../hooks';
import { digitsOnly, phoneFormSchema, spacedMobile, type PhoneForm } from '../phone';
import { AuthScreen } from './AuthScreen';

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
    <AuthScreen>
      <Text variant="headlineSmall" style={styles.heading}>
        Welcome
      </Text>
      <Text variant="bodyMedium" style={[styles.hint, { color: colors.onSurfaceVariant }]}>
        Log in with the mobile number registered with the school.
      </Text>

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
            maxLength={11} // 10 digits and the space
            value={spacedMobile(value)}
            onChangeText={(text) => {
              sendOtp.reset();
              onChange(digitsOnly(text).slice(0, 10));
            }}
            onBlur={onBlur}
            onSubmitEditing={onSubmit}
            error={!!errors.phone}
            outlineStyle={styles.outline}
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
        contentStyle={styles.buttonContent}
      >
        Send OTP
      </Button>

      <View style={styles.note}>
        <Icon source="message-text-lock-outline" size={16} color={colors.onSurfaceVariant} />
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          We will send a one-time code to this number by SMS.
        </Text>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  heading: { fontWeight: '700' },
  hint: { marginBottom: 16 },
  outline: { borderRadius: 12 },
  buttonContent: { height: 52 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, alignSelf: 'center' },
});
