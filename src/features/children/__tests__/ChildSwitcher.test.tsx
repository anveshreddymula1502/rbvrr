import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { getItem, setItem } from '@/lib/storage';
import { lightTheme } from '@/theme';

import type { Child } from '../api';
import { ChildProvider } from '../components/ChildProvider';
import { ChildSwitcher } from '../components/ChildSwitcher';
import { useMyChildren } from '../hooks';

jest.mock('../hooks', () => ({ useMyChildren: jest.fn() }));
jest.mock('@/lib/storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

const arjun: Child = {
  id: 's1',
  fullName: 'Arjun',
  rollNo: 1,
  classId: 'c5',
  className: 'Class 5-A',
};
const divya: Child = {
  id: 's2',
  fullName: 'Divya',
  rollNo: 1,
  classId: 'c10',
  className: 'Class 10-A',
};

function mockChildren(data: Child[]) {
  (useMyChildren as jest.Mock).mockReturnValue({ isPending: false, isError: false, data });
}

async function renderSwitcher() {
  await render(
    <PaperProvider theme={lightTheme}>
      <ChildProvider>
        <ChildSwitcher />
      </ChildProvider>
    </PaperProvider>,
  );
}

const isSelected = (label: string) =>
  screen.getByLabelText(label).props.accessibilityState?.selected;

beforeEach(() => jest.clearAllMocks());

test('a parent with two children can switch, and the choice is remembered', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();

  expect(await screen.findByLabelText('Arjun, Class 5-A')).toBeTruthy();
  expect(isSelected('Arjun, Class 5-A')).toBe(true);

  await fireEvent.press(screen.getByLabelText('Divya, Class 10-A'));
  expect(isSelected('Divya, Class 10-A')).toBe(true);
  expect(setItem).toHaveBeenCalledWith('rbvrr.selectedChildId', 's2');
});

test('reopens on the child picked last time', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue('s2');
  await renderSwitcher();
  expect(await screen.findByLabelText('Divya, Class 10-A')).toBeTruthy();
  expect(isSelected('Divya, Class 10-A')).toBe(true);
});

test('a parent with one child sees just that child, no switcher', async () => {
  mockChildren([arjun]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  expect(await screen.findByText('Arjun')).toBeTruthy();
  expect(screen.getByText('Class 5-A')).toBeTruthy();
  expect(screen.queryByText('Showing details for')).toBeNull();
});

test('a parent with no linked children is told to contact the office', async () => {
  mockChildren([]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  expect(await screen.findByText(/No children are linked/)).toBeTruthy();
});
