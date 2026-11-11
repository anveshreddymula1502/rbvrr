import type { Profile } from './api';

export type NoAccessReason = 'not-registered' | 'admin-web-only' | 'alumni';

type Input = {
  signedIn: boolean;
  role: Profile['role'] | null;
  isWeb: boolean;
};

// Where a user belongs after login. Every route guard in app/ uses this one function.
export function homeRouteFor({ signedIn, role, isWeb }: Input): string {
  if (!signedIn) return '/login';
  switch (role) {
    case 'parent':
      return '/parent';
    case 'teacher':
      return '/teacher';
    case 'admin':
      return isWeb ? '/admin' : noAccess('admin-web-only');
    case 'alumni':
      return noAccess('alumni'); // alumni corner arrives in Phase 2
    default:
      return noAccess('not-registered');
  }
}

function noAccess(reason: NoAccessReason): string {
  return `/no-access?reason=${reason}`;
}
