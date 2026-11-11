import { BottomSheet } from '@/components/BottomSheet';

import type { Homework } from '../api';
import { HomeworkContent } from './HomeworkContent';

// The homework being read, or null.
export type OpenHomework = { id: string; initial?: Homework } | null;

type Props = {
  homework: OpenHomework;
  onDismiss: () => void;
};

// Homework in a sheet that slides up from the bottom (Home and the Homework tab).
export function HomeworkSheet({ homework, onDismiss }: Props) {
  return (
    <BottomSheet visible={!!homework} onDismiss={onDismiss}>
      {homework ? <HomeworkContent id={homework.id} initial={homework.initial} /> : null}
    </BottomSheet>
  );
}
