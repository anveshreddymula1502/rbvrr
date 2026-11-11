import { useLocalSearchParams } from 'expo-router';

import { NoticeDetail } from '@/features/notices/components/NoticeDetail';

export default function NoticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NoticeDetail id={id} />;
}
