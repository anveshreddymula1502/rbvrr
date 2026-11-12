import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { tabIcon } from '../tabs';

async function renderIcon(dot?: boolean) {
  const TabIcon = tabIcon('bell-outline', 'bell', dot);
  await render(
    <PaperProvider theme={lightTheme}>
      <TabIcon color="#000000" size={24} focused={false} />
    </PaperProvider>,
  );
}

test('a tab icon shows a dot when something is unread', async () => {
  await renderIcon(true);
  expect(screen.getByTestId('unread-dot')).toBeTruthy();
});

test('no dot otherwise', async () => {
  await renderIcon();
  expect(screen.queryByTestId('unread-dot')).toBeNull();
});
