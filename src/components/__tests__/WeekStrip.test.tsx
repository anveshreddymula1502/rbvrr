import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { WeekStrip } from '../WeekStrip';

const days = ['2026-11-09', '2026-11-10', '2026-11-11'];

test('shows each day, marks today and the selected day, and counts for screen readers', async () => {
  const onSelect = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <WeekStrip
        days={days}
        selected="2026-11-10"
        onSelect={onSelect}
        today="2026-11-11"
        counts={{ '2026-11-10': 2 }}
        countLabel={(n) => `${n} homework`}
      />
    </PaperProvider>,
  );
  // Short weekdays only ("Today" did not fit narrow phones); today is still announced.
  expect(screen.getByText('Wed')).toBeTruthy();
  expect(screen.queryByText('Today')).toBeNull();
  expect(screen.getByText('Mon')).toBeTruthy();
  const tuesday = screen.getByLabelText('Tuesday, 10 November, 2 homework');
  expect(tuesday.props.accessibilityState.selected).toBe(true);
  expect(screen.getByLabelText('Today, Wednesday, 11 November')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Monday, 9 November'));
  expect(onSelect).toHaveBeenCalledWith('2026-11-09');
});
