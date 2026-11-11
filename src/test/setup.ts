// Runs before every test file. Unit tests never talk to a real database: this stub
// replaces the Supabase client, and tests that need specific answers mock it further.
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: { signInWithOtp: jest.fn(), verifyOtp: jest.fn(), signOut: jest.fn() },
    storage: { from: jest.fn() },
  },
}));
