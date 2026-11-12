import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import { fetchTeachingClasses } from '../api';
import { WhatITeach } from '../components/WhatITeach';

jest.mock('@/features/auth/components/AuthProvider', () => ({
  useSession: () => ({ session: { user: { id: 't1' } } }),
}));
jest.mock('../api', () => ({ fetchTeachingClasses: jest.fn() }));

async function renderSection() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <WhatITeach />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

test('lists each class with the subjects taught there', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([
    {
      id: 'c5',
      name: 'Class 5-A',
      isClassTeacher: true,
      classTeacher: 'K. Lakshmi',
      subjects: ['Mathematics', 'Telugu'],
    },
    {
      id: 'c10',
      name: 'Class 10-A',
      isClassTeacher: false,
      classTeacher: 'P. Ramesh',
      subjects: ['Mathematics'],
    },
  ]);
  await renderSection();
  expect(
    await screen.findByLabelText('Class 5-A: Class teacher, Mathematics, Telugu'),
  ).toBeTruthy();
  expect(screen.getByLabelText('Class 10-A: Mathematics')).toBeTruthy();
});

test('says so when nothing is assigned yet', async () => {
  (fetchTeachingClasses as jest.Mock).mockResolvedValue([]);
  await renderSection();
  expect(await screen.findByText('No classes are assigned to you yet.')).toBeTruthy();
});
