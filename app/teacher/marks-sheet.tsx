import { useLocalSearchParams } from 'expo-router';

import { MarksSheetView } from '@/features/marks/components/MarksSheetView';

export default function MarksSheetScreen() {
  const { examId, subjectId } = useLocalSearchParams<{ examId: string; subjectId: string }>();
  return <MarksSheetView examId={examId} subjectId={subjectId} />;
}
