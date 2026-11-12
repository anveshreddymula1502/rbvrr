// What the ☰ side menu lists for each role.

export type MenuItem = {
  title: string;
  icon: string;
  href: string;
  dot?: boolean; // something unread on that screen
};

// Every parent feature, in the same order as the tab bar, then the extra screens.
export const PARENT_MENU: MenuItem[] = [
  { title: 'Home', icon: 'home-outline', href: '/parent' },
  { title: 'Calendar', icon: 'calendar-blank-outline', href: '/parent/calendar' },
  { title: 'Fees', icon: 'wallet-outline', href: '/parent/fees' },
  { title: 'Homework', icon: 'book-open-outline', href: '/parent/homework' },
  { title: 'Notices', icon: 'bell-outline', href: '/parent/notices' },
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/parent/attendance' },
  { title: 'Leave', icon: 'calendar-account-outline', href: '/parent/leave' },
  { title: 'Timetable', icon: 'timetable', href: '/parent/timetable' },
  { title: 'Results', icon: 'chart-box-outline', href: '/parent/results' },
];

export const TEACHER_MENU: MenuItem[] = [
  { title: 'Home', icon: 'home-outline', href: '/teacher' },
  { title: 'Attendance', icon: 'calendar-check-outline', href: '/teacher/attendance' },
  { title: 'Homework', icon: 'book-open-outline', href: '/teacher/homework' },
  { title: 'Notices', icon: 'bell-outline', href: '/teacher/notices' },
  { title: 'Marks', icon: 'chart-box-outline', href: '/teacher/marks' },
  { title: 'Leave requests', icon: 'calendar-account-outline', href: '/teacher/leave' },
];
