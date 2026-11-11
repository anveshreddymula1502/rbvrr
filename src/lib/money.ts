// Rupees with Indian digit grouping: 120000 -> "₹1,20,000", 2500.5 -> "₹2,500.50".
// Written by hand rather than with Intl so it looks the same on every phone.
export function formatRupees(amount: number): string {
  const paise = Math.round(Math.abs(amount) * 100);
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;

  const digits = String(rupees);
  const lastThree = digits.slice(-3);
  const higher = digits.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  const grouped = higher ? `${higher},${lastThree}` : lastThree;

  return `${amount < 0 ? '-' : ''}₹${grouped}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}
