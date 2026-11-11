import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { SideMenu } from '../components/SideMenu';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/features/auth/hooks', () => ({
  useMyProfile: () => ({ data: { full_name: 'Venkat Rao', role: 'parent' } }),
  useSignOut: () => ({ mutate: jest.fn(), isPending: false, error: null }),
}));

const onDismiss = jest.fn();

async function renderMenu(visible = true) {
  await render(
    <PaperProvider theme={lightTheme}>
      <SideMenu visible={visible} onDismiss={onDismiss} />
    </PaperProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

test('shows the parent, the extra screens and sign out, but not the school name', async () => {
  await renderMenu();
  expect(screen.getByText('Venkat Rao')).toBeTruthy();
  expect(screen.getByText('VR')).toBeTruthy();
  expect(screen.queryByText('RBVRR')).toBeNull();
  for (const item of ['Attendance', 'Timetable', 'Results', 'Sign out']) {
    expect(screen.getByText(item)).toBeTruthy();
  }
});

test('tapping the parent’s name opens their profile', async () => {
  await renderMenu();
  await fireEvent.press(screen.getByLabelText('Venkat Rao profile'));
  expect(onDismiss).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith('/parent/profile');
});

test('choosing an item closes the menu and opens that screen', async () => {
  await renderMenu();
  await fireEvent.press(screen.getByText('Timetable'));
  expect(onDismiss).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith('/parent/timetable');
});

test('nothing is shown while the menu is closed', async () => {
  await renderMenu(false);
  expect(screen.queryByText('Attendance')).toBeNull();
});
