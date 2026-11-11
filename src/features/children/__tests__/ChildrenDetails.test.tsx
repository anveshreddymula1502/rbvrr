import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/theme';

import type { Child } from '../api';
import { ChildrenDetails } from '../components/ChildrenDetails';
import { useSelectedChild } from '../components/ChildProvider';

jest.mock('../components/ChildProvider', () => ({ useSelectedChild: jest.fn() }));

const arjun: Child = {
  id: 's1',
  fullName: 'Arjun',
  admissionNo: 'RB2022001',
  rollNo: 1,
  dob: '2016-04-12',
  classId: 'c5',
  className: 'Class 5-A',
  relation: 'father',
};
const meghana: Child = {
  ...arjun,
  id: 's2',
  fullName: 'Meghana',
  admissionNo: 'RB2025002',
  rollNo: null,
  dob: null,
  className: 'UKG-A',
  relation: 'mother',
};

const renderDetails = (children: Child[]) => {
  (useSelectedChild as jest.Mock).mockReturnValue({ children, selected: children[0] });
  return render(
    <PaperProvider theme={lightTheme}>
      <ChildrenDetails />
    </PaperProvider>,
  );
};

test('shows each child with class, admission number, roll number, birthday and relationship', async () => {
  await renderDetails([arjun, meghana]);
  expect(screen.getByText('CHILDREN')).toBeTruthy();
  expect(screen.getByText('Arjun')).toBeTruthy();
  expect(screen.getByText('Class 5-A')).toBeTruthy();
  expect(screen.getByLabelText('Admission no.: RB2022001')).toBeTruthy();
  expect(screen.getByLabelText('Roll no.: 1')).toBeTruthy();
  expect(screen.getByLabelText('Date of birth: 12 April 2016')).toBeTruthy();
  expect(screen.getByLabelText('Relationship: Father')).toBeTruthy();
  expect(screen.getByText('Meghana')).toBeTruthy();
  expect(screen.getByLabelText('Relationship: Mother')).toBeTruthy();
});

test('missing roll number or birthday shows a dash', async () => {
  await renderDetails([meghana]);
  expect(screen.getByText('CHILD')).toBeTruthy();
  expect(screen.getByLabelText('Roll no.: —')).toBeTruthy();
  expect(screen.getByLabelText('Date of birth: —')).toBeTruthy();
});
