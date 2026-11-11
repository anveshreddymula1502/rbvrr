import { fireEvent, screen } from '@testing-library/react-native';

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Opens the child switcher menu and picks a child by the start of its label,
// e.g. "Divya, Class 10-A" (the full label also has the roll and admission numbers).
export async function switchChild(label: string) {
  await fireEvent.press(screen.getByLabelText(/Change child$/));
  await fireEvent.press(await screen.findByLabelText(new RegExp(`^${escapeRegExp(label)}`)));
}
