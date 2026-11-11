import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { switchChild } from '@/test/switchChild';
import { lightTheme } from '@/theme';

import type { Period } from '../api';
import { TimetableView } from '../components/TimetableView';
import { useTimetable, useTimetableImageUrl } from '../hooks';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
const arjun = { id: 's1', fullName: 'Arjun', rollNo: 1, classId: 'c5', className: 'Class 5-A' };
const divya = { id: 's2', fullName: 'Divya', rollNo: 1, classId: 'c10', className: 'Class 10-A' };
const mockSelect = jest.fn();
jest.mock('@/features/children/components/ChildProvider', () => ({
  useSelectedChild: () => ({ children: [arjun, divya], selected: arjun, select: mockSelect }),
}));
jest.mock('../days', () => ({ ...jest.requireActual('../days'), defaultDay: () => 1 }));
jest.mock('../hooks', () => ({ useTimetable: jest.fn(), useTimetableImageUrl: jest.fn() }));

const period = (id: string, day: number, subject: string): Period => ({
  id,
  dayOfWeek: day,
  period: 1,
  startTime: '09:00:00',
  endTime: '09:45:00',
  subject,
  teacher: 'K. Lakshmi',
});

function mockTimetable(periods: Period[], imagePath: string | null = null) {
  (useTimetable as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    data: { periods, imagePath },
  });
}

const renderView = () =>
  render(
    <PaperProvider theme={lightTheme}>
      <TimetableView />
    </PaperProvider>,
  );

test('shows one weekday at a time with time, subject and teacher', async () => {
  mockTimetable([period('p1', 1, 'English'), period('p2', 2, 'Telugu')]);
  await renderView();
  expect(screen.getByText('English')).toBeTruthy();
  expect(screen.getByText('K. Lakshmi')).toBeTruthy();
  expect(screen.getByText('9:00 am')).toBeTruthy();
  expect(screen.queryByText('Telugu')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Tuesday'));
  expect(screen.getByText('Telugu')).toBeTruthy();
  expect(screen.queryByText('English')).toBeNull();
});

test('a day without classes says so', async () => {
  mockTimetable([period('p1', 1, 'English')]);
  await renderView();
  await fireEvent.press(screen.getByLabelText('Saturday'));
  expect(screen.getByText('No classes on Saturday.')).toBeTruthy();
});

test('falls back to the uploaded image when there are no periods', async () => {
  mockTimetable([], 'c10/timetable.png');
  (useTimetableImageUrl as jest.Mock).mockReturnValue({
    isPending: false,
    isError: false,
    data: 'https://signed/timetable.png',
  });
  await renderView();
  expect(screen.getByLabelText('Timetable for Class 5-A')).toBeTruthy();
  expect(screen.getByText('Open full size')).toBeTruthy();
});

test('says the timetable is not added yet when there is nothing', async () => {
  mockTimetable([]);
  await renderView();
  expect(screen.getByText('The timetable for Class 5-A has not been added yet.')).toBeTruthy();
});

test('the child can be switched on the timetable screen', async () => {
  mockTimetable([period('p1', 1, 'English')]);
  await renderView();
  await switchChild('Divya, Class 10-A');
  expect(mockSelect).toHaveBeenCalledWith('s2');
});

test('the switcher stays visible when the class has only an image or nothing', async () => {
  mockTimetable([]);
  await renderView();
  expect(screen.getByLabelText(/Change child$/)).toBeTruthy();
});
