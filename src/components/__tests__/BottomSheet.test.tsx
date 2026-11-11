import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { BottomSheet } from '../BottomSheet';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

test('shows its content with a drag handle, and closes when tapping outside', async () => {
  const onDismiss = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <BottomSheet visible onDismiss={onDismiss}>
        <Text>Notice text</Text>
      </BottomSheet>
    </PaperProvider>,
  );
  expect(screen.getByText('Notice text')).toBeTruthy();
  expect(screen.getByLabelText('Drag down to close')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('modal-backdrop'));
  expect(onDismiss).toHaveBeenCalled();
});
