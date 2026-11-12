import { router } from 'expo-router';

// Opens the attendance register on a class and day (from Home or a class sheet).
export function openRegister(classId: string, date: string) {
  router.navigate({
    pathname: '/teacher/attendance',
    // `opened` makes every tap count, even for the same class and day.
    params: { classId, date, opened: String(Date.now()) },
  });
}
