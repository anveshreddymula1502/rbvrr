import { useLocalSearchParams } from 'expo-router';

import { HomeworkFormLoader } from '@/features/homework/components/HomeworkFormLoader';

export default function HomeworkFormScreen() {
  const { id, classId, subjectName } = useLocalSearchParams<{
    id?: string;
    classId?: string;
    subjectName?: string;
  }>();
  return <HomeworkFormLoader id={id} classId={classId} subjectName={subjectName} />;
}
