import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { IntroScreen, MIN_SHOW_MS } from '../components/IntroScreen';

jest.mock('@/features/school/hooks', () => ({
  useSchool: jest.fn(),
}));
const { useSchool } = jest.requireMock('@/features/school/hooks');

const onShown = jest.fn();
const onDone = jest.fn();

function intro(ready: boolean) {
  return (
    <PaperProvider theme={lightTheme}>
      <IntroScreen ready={ready} onShown={onShown} onDone={onDone} />
    </PaperProvider>
  );
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
  useSchool.mockReturnValue({
    data: { name: 'Raja Bahadur Venkata Rama Reddy High School', address: 'Hyderabad' },
  });
});

afterEach(() => jest.useRealTimers());

test('shows the logo, the school name and the address', async () => {
  await render(intro(false));
  expect(screen.getByLabelText('School logo')).toBeTruthy();
  expect(screen.getByText('Raja Bahadur Venkata Rama Reddy High School')).toBeTruthy();
  expect(screen.getByText('Hyderabad')).toBeTruthy();
});

test('stays until the app is ready, even after the minimum time', async () => {
  const { rerender } = await render(intro(false));
  await act(() => jest.advanceTimersByTime(MIN_SHOW_MS + 2000));
  expect(onDone).not.toHaveBeenCalled();

  await rerender(intro(true));
  await act(() => jest.advanceTimersByTime(1000));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('stays for the minimum time, even when the app is ready at once', async () => {
  await render(intro(true));
  await act(() => jest.advanceTimersByTime(MIN_SHOW_MS - 100));
  expect(onDone).not.toHaveBeenCalled();
  await act(() => jest.advanceTimersByTime(100)); // minimum time reached: the fade starts
  await act(() => jest.advanceTimersByTime(1000));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('with Reduce Motion on, nothing ripples; it still finishes', async () => {
  (AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mockResolvedValue(true);
  await render(intro(true));
  expect(screen.getByText('Raja Bahadur Venkata Rama Reddy High School')).toBeTruthy();
  await act(() => jest.advanceTimersByTime(MIN_SHOW_MS));
  await act(() => jest.advanceTimersByTime(1000));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('without the school details (offline) it shows just the logo', async () => {
  useSchool.mockReturnValue({ data: undefined });
  await render(intro(false));
  expect(screen.getByLabelText('School logo')).toBeTruthy();
  expect(screen.queryByText('Hyderabad')).toBeNull();
});
