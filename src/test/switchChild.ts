import { fireEvent, screen } from '@testing-library/react-native';

// Opens the child switcher menu and picks a child by its "Name, Class" label.
export async function switchChild(label: string) {
  await fireEvent.press(screen.getByLabelText(/Change child$/));
  await fireEvent.press(await screen.findByLabelText(label));
}
