// Runs before every test file. Unit tests never talk to a real database: this stub
// replaces the Supabase client, and tests that need specific answers mock it further.
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: { signInWithOtp: jest.fn(), verifyOtp: jest.fn(), signOut: jest.fn() },
    storage: { from: jest.fn() },
  },
}));

// Paper's Menu waits to measure its anchor on screen before opening, which never happens
// in tests. This stand-in shows the anchor, and the items whenever the menu is open.
jest.mock('react-native-paper', () => {
  const actual = jest.requireActual('react-native-paper');
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  function Menu({
    visible,
    anchor,
    children,
  }: {
    visible: boolean;
    anchor: unknown;
    children: unknown;
  }) {
    return React.createElement(View, null, anchor, visible ? children : null);
  }
  Menu.Item = actual.Menu.Item;
  return { ...actual, Menu };
});
