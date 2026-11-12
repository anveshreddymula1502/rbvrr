import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { MonthCalendar } from '../MonthCalendar';

const props = {
  month: new Date(2026, 10, 11), // November 2026
  selectedDate: '2026-11-11',
  today: '2026-11-11',
  onMonthChange: jest.fn(),
  onSelectDate: jest.fn(),
};

const renderCalendar = (extra = {}) =>
  render(
    <PaperProvider theme={lightTheme}>
      <MonthCalendar {...props} {...extra} />
    </PaperProvider>,
  );

beforeEach(() => jest.clearAllMocks());

test('shows the month name and every day of the month', async () => {
  await renderCalendar();
  expect(screen.getByText('November 2026')).toBeTruthy();
  expect(screen.getByLabelText('1 November 2026')).toBeTruthy();
  expect(screen.getByLabelText('30 November 2026')).toBeTruthy();
  expect(screen.queryByLabelText('31 October 2026')).toBeNull(); // other months stay blank
});

test('tapping a day selects it', async () => {
  await renderCalendar();
  expect(screen.getByLabelText('11 November 2026').props.accessibilityState.selected).toBe(true);
  await fireEvent.press(screen.getByLabelText('14 November 2026'));
  expect(props.onSelectDate).toHaveBeenCalledWith('2026-11-14');
});

test('arrows move a month back or forward', async () => {
  await renderCalendar();
  await fireEvent.press(screen.getByLabelText('Next month'));
  expect(props.onMonthChange.mock.calls[0][0].getMonth()).toBe(11); // December
  await fireEvent.press(screen.getByLabelText('Previous month'));
  expect(props.onMonthChange.mock.calls[1][0].getMonth()).toBe(9); // October
});

test('days with events are described for screen readers', async () => {
  await renderCalendar({
    dots: { '2026-11-14': ['red'] },
    describeDay: (date: string) => (date === '2026-11-14' ? "Children's Day" : undefined),
  });
  expect(screen.getByLabelText("14 November 2026, Children's Day")).toBeTruthy();
});

test('arrows stop at the first and last month allowed', async () => {
  await renderCalendar({ minMonth: new Date(2026, 5, 1), maxMonth: new Date(2026, 10, 1) });
  expect(screen.getByLabelText('Next month').props.accessibilityState.disabled).toBe(true);
  expect(screen.getByLabelText('Previous month').props.accessibilityState.disabled).toBe(false);
});

test('coloured days get their fill, and keep it when selected', async () => {
  await renderCalendar({
    dayColors: {
      '2026-11-10': { fill: '#D9F2E1', text: '#17652F' },
      '2026-11-11': { fill: '#FDECEA', text: '#B3261E' },
    },
  });
  expect(screen.getByText('10')).toHaveStyle({ color: '#17652F' });
  // 11 is selected and absent: still red, with a ring instead of the blue fill.
  expect(screen.getByText('11')).toHaveStyle({ color: '#B3261E' });
});
