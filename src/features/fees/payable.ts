import { addDays } from 'date-fns';
import { router } from 'expo-router';
import { useMemo } from 'react';

import type { Child } from '@/features/children/api';
import { parseDate, toDateString, today } from '@/lib/dates';

import { useFees } from './hooks';
import { buildStatement, type FeeStatement } from './statement';

// Home only nags about fees that are late or due within this many days.
export const HOME_DUE_WITHIN_DAYS = 30;

// Should Home show this fee? Yes if something is overdue or due soon; not for a term
// whose due date is still months away.
export function isDueSoon(toPay: FeeStatement['toPay'], day: string): boolean {
  if (!toPay) return false;
  if (toPay.overdueSince) return true;
  const limit = toDateString(addDays(parseDate(day), HOME_DUE_WITHIN_DAYS));
  return !!toPay.dueDate && toPay.dueDate <= limit;
}

// One child's fee position, shared by Home and the Fees tab so both decide the same way
// whether the Pay button is offered.
export function usePayableFees(child: Child) {
  const fees = useFees(child);
  const statement = useMemo(
    () => (fees.data ? buildStatement(fees.data.items, fees.data.payments, today()) : null),
    [fees.data],
  );
  const pendingTerms = (fees.data?.claims ?? [])
    .filter((c) => c.status === 'pending')
    .map((c) => c.term);
  // A UPI payment already waiting for the office covers the terms to pay.
  const awaitingConfirmation =
    !!statement?.toPay && statement.toPay.terms.some((t) => pendingTerms.includes(t));
  // Online payment needs the school's UPI ID, and nothing already waiting for those terms.
  const canPayOnline = !!fees.school?.upi_id && !!statement?.toPay && !awaitingConfirmation;

  const openPay = () => {
    if (!statement?.toPay) return;
    router.push({ pathname: '/parent/pay', params: { term: statement.toPay.terms[0] } });
  };

  return { fees, statement, pendingTerms, awaitingConfirmation, canPayOnline, openPay };
}
