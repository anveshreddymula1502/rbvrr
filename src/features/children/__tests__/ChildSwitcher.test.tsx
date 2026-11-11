import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { getItem, setItem } from '@/lib/storage';
import { switchChild } from '@/test/switchChild';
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
  admissionNo: 'RB2022001',
  rollNo: 1,
  dob: null,
  relation: 'father',
  classId: 'c5',
  className: 'Class 5-A',
};
const divya: Child = {
  id: 's2',
  fullName: 'Divya',
  admissionNo: 'RB2017004',
  rollNo: 1,
  dob: null,
  relation: 'father',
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

const pill = () => screen.getByLabelText(/Change child$/);

beforeEach(() => jest.clearAllMocks());

test('a parent with two children can switch, and the choice is remembered', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();

  expect(await screen.findByLabelText('Showing Arjun, Class 5-A. Change child')).toBeTruthy();

  await switchChild('Divya, Class 10-A');
  expect(pill().props.accessibilityLabel).toBe('Showing Divya, Class 10-A. Change child');
  expect(setItem).toHaveBeenCalledWith('rbvrr.selectedChildId', 's2');
});

test('the menu marks the child being shown', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  await fireEvent.press(await screen.findByLabelText(/Change child$/));
  const arjunItem = await screen.findByLabelText(
    'Arjun, Class 5-A, roll number 1, admission number RB2022001',
  );
  expect(arjunItem.props.accessibilityState?.selected).toBe(true);
});

test('the menu lists each child with class, roll number and admission number', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  await fireEvent.press(await screen.findByLabelText(/Change child$/));
  expect(screen.getByText('YOUR CHILDREN')).toBeTruthy();
  expect(screen.getByText('Class 10-A · Roll no. 1')).toBeTruthy();
  expect(screen.getByText('Admission no. RB2017004')).toBeTruthy();
});

test('reopens on the child picked last time', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue('s2');
  await renderSwitcher();
  expect(await screen.findByLabelText('Showing Divya, Class 10-A. Change child')).toBeTruthy();
});

test('a parent with one child sees the name and class, with nothing to switch', async () => {
  mockChildren([arjun]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  expect(await screen.findByLabelText('Arjun, Class 5-A · Roll 1')).toBeTruthy();
  expect(screen.getByText('Class 5-A · Roll 1')).toBeTruthy();
  expect(screen.queryByLabelText(/Change child$/)).toBeNull();
});

test('the header shows the child’s initials, name, class and roll number', async () => {
  mockChildren([arjun, divya]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  expect(await screen.findByText('A')).toBeTruthy();
  expect(screen.getByText('Arjun')).toBeTruthy();
  expect(screen.getByText('Class 5-A · Roll 1')).toBeTruthy();
});

test('a parent with no linked children is told to contact the office', async () => {
  mockChildren([]);
  (getItem as jest.Mock).mockResolvedValue(null);
  await renderSwitcher();
  expect(await screen.findByText(/No children are linked/)).toBeTruthy();
});
