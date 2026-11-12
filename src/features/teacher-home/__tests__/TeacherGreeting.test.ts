import { greetingFor } from '../components/TeacherGreeting';

test('greets by time of day', () => {
  expect(greetingFor(7)).toBe('Good morning');
  expect(greetingFor(12)).toBe('Good afternoon');
  expect(greetingFor(16)).toBe('Good afternoon');
  expect(greetingFor(19)).toBe('Good evening');
});
