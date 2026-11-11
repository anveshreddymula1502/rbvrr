import { Screen } from '@/components/Screen';

import { NoticeContent } from './NoticeContent';

// A notice as a full screen (for links straight to a notice, e.g. from notifications).
// Inside the app, notices open in NoticeSheet instead.
export function NoticeDetail({ id }: { id: string }) {
  return (
    <Screen>
      <NoticeContent id={id} />
    </Screen>
  );
}
