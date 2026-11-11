import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { AttachmentLink } from '../AttachmentLink';
import { DateBadge } from '../DateBadge';
import { EmptyState } from '../EmptyState';

const withTheme = (ui: ReactNode) => render(<PaperProvider theme={lightTheme}>{ui}</PaperProvider>);

test('DateBadge shows the day and short month, and reads the full date aloud', async () => {
  await withTheme(<DateBadge date="2026-11-14" />);
  expect(screen.getByText('14')).toBeTruthy();
  expect(screen.getByText('NOV')).toBeTruthy();
  expect(screen.getByLabelText('14 November 2026')).toBeTruthy();
});

test('EmptyState shows its message and action', async () => {
  const onAction = jest.fn();
  await withTheme(
    <EmptyState
      icon="bell-outline"
      message="No notices yet."
      actionLabel="Refresh"
      onAction={onAction}
    />,
  );
  expect(screen.getByText('No notices yet.')).toBeTruthy();
  await fireEvent.press(screen.getByText('Refresh'));
  expect(onAction).toHaveBeenCalled();
});

describe('AttachmentLink', () => {
  const openURL = jest.spyOn(Linking, 'openURL');

  beforeEach(() => openURL.mockReset());

  test('opens the signed URL for the file', async () => {
    openURL.mockResolvedValue();
    const getUrl = jest.fn().mockResolvedValue('https://files.example/signed');
    await withTheme(<AttachmentLink path="class-1/worksheet.pdf" getUrl={getUrl} />);
    await fireEvent.press(screen.getByText('worksheet.pdf'));
    expect(getUrl).toHaveBeenCalledWith('class-1/worksheet.pdf');
    expect(openURL).toHaveBeenCalledWith('https://files.example/signed');
  });

  test('shows an error when the file cannot be opened', async () => {
    const getUrl = jest.fn().mockRejectedValue(new Error('offline'));
    await withTheme(<AttachmentLink path="class-1/photo.jpg" getUrl={getUrl} />);
    await fireEvent.press(screen.getByText('photo.jpg'));
    expect(await screen.findByText(/Could not open the attachment/)).toBeTruthy();
    expect(openURL).not.toHaveBeenCalled();
  });
});
