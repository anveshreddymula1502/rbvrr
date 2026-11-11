import { BottomSheet } from '@/components/BottomSheet';

import type { Notice } from '../api';
import { NoticeContent } from './NoticeContent';

// The notice being read, or null. `initial` is passed when the caller already has the
// full notice, so the sheet opens with it straight away.
export type OpenNotice = { id: string; initial?: Notice } | null;

type Props = {
  notice: OpenNotice;
  onDismiss: () => void;
};

// A notice in a sheet that slides up from the bottom (Home and the Notices tab).
export function NoticeSheet({ notice, onDismiss }: Props) {
  return (
    <BottomSheet visible={!!notice} onDismiss={onDismiss}>
      {notice ? <NoticeContent id={notice.id} initial={notice.initial} /> : null}
    </BottomSheet>
  );
}
