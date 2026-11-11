import { Button, HelperText, useTheme } from 'react-native-paper';

import { authErrorMessage } from '../errors';
import { useSignOut } from '../hooks';

export function SignOutButton() {
  const { colors } = useTheme();
  const signOut = useSignOut();
  return (
    <>
      <Button
        mode="text"
        icon="logout"
        textColor={colors.error}
        onPress={() => signOut.mutate()}
        loading={signOut.isPending}
        disabled={signOut.isPending}
      >
        Sign out
      </Button>
      {signOut.error ? (
        <HelperText type="error">{authErrorMessage(signOut.error)}</HelperText>
      ) : null}
    </>
  );
}
