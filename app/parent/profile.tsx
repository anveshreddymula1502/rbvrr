import { ProfileView } from '@/features/auth/components/ProfileView';
import { ChildrenDetails } from '@/features/children/components/ChildrenDetails';

export default function ProfileScreen() {
  return (
    <ProfileView>
      <ChildrenDetails />
    </ProfileView>
  );
}
