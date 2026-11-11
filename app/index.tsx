import { Redirect } from 'expo-router';

// Role-based redirect after login is added in prompt 1.4.
export default function Index() {
  return <Redirect href="/login" />;
}
