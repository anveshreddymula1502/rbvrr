import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { SideMenu } from '../components/SideMenu';
import { PARENT_MENU } from '../items';

jest.mock('expo-router', () => ({
  router: { navigate: jest.fn() },
  usePathname: () => '/parent/fees',
}));
const mockSignOut = jest.fn();
jest.mock('@/features/auth/hooks', () => ({
  useMyProfile: () => ({ data: { full_name: 'Venkat Rao', role: 'parent' } }),
  useSignOut: () => ({ mutate: mockSignOut, isPending: false, error: null }),
}));
jest.mock('@/features/school/hooks', () => ({
  useSchool: () => ({ data: { name: 'Raja Bahadur Venkata Rama Reddy High School' } }),
}));

const onDismiss = jest.fn();

async function renderMenu(visible = true, items = PARENT_MENU) {
  await render(
    <PaperProvider theme={lightTheme}>
      <SideMenu
        items={items}
        profileHref="/parent/profile"
        visible={visible}
        onDismiss={onDismiss}
      />
    </PaperProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

test('shows the school, the parent, every feature and sign out', async () => {
  await renderMenu();
  expect(screen.getByLabelText('School logo')).toBeTruthy();
  expect(screen.getByText('Raja Bahadur Venkata Rama Reddy High School')).toBeTruthy();
  expect(screen.getByText('Venkat Rao')).toBeTruthy();
  for (const item of [
    'Home',
    'Calendar',
    'Fees',
    'Homework',
    'Notices',
    'Attendance',
    'Timetable',
    'Results',
  ]) {
    expect(screen.getByLabelText(item)).toBeTruthy();
  }
  expect(screen.getByText('Sign out')).toBeTruthy();
});

test('the page you are on is marked', async () => {
  await renderMenu();
  expect(screen.getByLabelText('Fees').props.accessibilityState.selected).toBe(true);
  expect(screen.getByLabelText('Home').props.accessibilityState.selected).toBe(false);
});

test('choosing a feature closes the menu and goes there', async () => {
  await renderMenu();
  await fireEvent.press(screen.getByLabelText('Timetable'));
  expect(onDismiss).toHaveBeenCalled();
  expect(router.navigate).toHaveBeenCalledWith('/parent/timetable');
});

test('tapping the parent opens their profile', async () => {
  await renderMenu();
  await fireEvent.press(screen.getByLabelText('Venkat Rao profile'));
  expect(router.navigate).toHaveBeenCalledWith('/parent/profile');
});

test('nothing is shown while the menu is closed', async () => {
  await renderMenu(false);
  expect(screen.queryByText('Venkat Rao')).toBeNull();
});

test('tapping outside the drawer closes it', async () => {
  await renderMenu();
  // Paper's Modal backdrop covers everything that is not the drawer.
  await fireEvent.press(screen.getByTestId('modal-backdrop'));
  expect(onDismiss).toHaveBeenCalled();
});

test('sign out is a full menu row', async () => {
  await renderMenu();
  await fireEvent.press(screen.getByLabelText('Sign out'));
  expect(mockSignOut).toHaveBeenCalled();
});

test('items with something unread have a dot', async () => {
  await renderMenu(
    true,
    PARENT_MENU.map((item) => ({ ...item, dot: item.title === 'Notices' })),
  );
  expect(screen.getByLabelText('Notices, new')).toBeTruthy();
  expect(screen.getByLabelText('Homework')).toBeTruthy();
  expect(screen.getAllByTestId('unread-dot')).toHaveLength(1);
});
