import { homeRouteFor } from '../homeRoute';

test('logged-out users go to login', () => {
  expect(homeRouteFor({ signedIn: false, role: null, isWeb: false })).toBe('/login');
});

test('parents and teachers go to their own area', () => {
  expect(homeRouteFor({ signedIn: true, role: 'parent', isWeb: false })).toBe('/parent');
  expect(homeRouteFor({ signedIn: true, role: 'teacher', isWeb: false })).toBe('/teacher');
});

test('admins use the web admin panel, not the phone app', () => {
  expect(homeRouteFor({ signedIn: true, role: 'admin', isWeb: true })).toBe('/admin');
  expect(homeRouteFor({ signedIn: true, role: 'admin', isWeb: false })).toBe(
    '/no-access?reason=admin-web-only',
  );
});

test('a login without a school profile is told to contact the office', () => {
  expect(homeRouteFor({ signedIn: true, role: null, isWeb: false })).toBe(
    '/no-access?reason=not-registered',
  );
});
