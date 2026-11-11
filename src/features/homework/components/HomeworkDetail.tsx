import { Screen } from '@/components/Screen';

import { HomeworkContent } from './HomeworkContent';

// Homework as a full screen (for links straight to it, e.g. from notifications).
// Inside the app, homework opens in HomeworkSheet instead.
export function HomeworkDetail({ id }: { id: string }) {
  return (
    <Screen>
      <HomeworkContent id={id} />
    </Screen>
  );
}
