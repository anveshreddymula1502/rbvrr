import { useLocalSearchParams } from 'expo-router';

import { NoticeFormLoader } from '@/features/notices/components/NoticeFormLoader';

export default function NoticeFormScreen() {
  const { id, classId } = useLocalSearchParams<{ id?: string; classId?: string }>();
  return <NoticeFormLoader id={id} classId={classId} />;
}
