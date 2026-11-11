import { useLocalSearchParams } from 'expo-router';

import { HomeworkDetail } from '@/features/homework/components/HomeworkDetail';

export default function HomeworkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HomeworkDetail id={id} />;
}
