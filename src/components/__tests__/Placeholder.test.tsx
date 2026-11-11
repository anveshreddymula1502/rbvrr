import { render, screen } from '@testing-library/react-native';

import { Placeholder } from '../Placeholder';

test('shows the screen title', async () => {
  await render(<Placeholder title="Notices" />);
  expect(screen.getByText('Notices')).toBeTruthy();
});
