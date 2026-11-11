import { Button, HelperText } from 'react-native-paper';

import { authErrorMessage } from '../errors';
import { useSignOut } from '../hooks';

export function SignOutButton() {
  const signOut = useSignOut();
  return (
    <>
      <Button
        mode="outlined"
        icon="logout"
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
