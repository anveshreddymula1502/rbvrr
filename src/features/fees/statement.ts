import type { FeeItem, Payment } from './api';

export type FeeStatus = 'paid' | 'partial' | 'due' | 'overdue';

export type FeeLine = FeeItem & {
  paid: number;
  balance: number; // still to pay, never below 0
  status: FeeStatus;
};

export type FeeStatement = {
  terms: { term: string; lines: FeeLine[] }[]; // in order of their first due date
  total: number;
  paid: number;
  outstanding: number;
  overdue: number; // part of outstanding that is past its due date
  nextDue: FeeLine | null; // the earliest unpaid item
};

function statusOf(item: FeeItem, paid: number, today: string): FeeStatus {
  if (paid >= item.amount) return 'paid';
  if (item.dueDate < today) return 'overdue';
  return paid > 0 ? 'partial' : 'due';
}

// Works out, per fee item, what has been paid and what is left. Dates are yyyy-MM-dd,
// so plain string comparison orders them correctly.
export function buildStatement(items: FeeItem[], payments: Payment[], today: string): FeeStatement {
  const paidByItem = new Map<string, number>();
  for (const p of payments)
    paidByItem.set(p.feeItemId, (paidByItem.get(p.feeItemId) ?? 0) + p.amount);

  const lines: FeeLine[] = [...items]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .map((item) => {
      const paid = paidByItem.get(item.id) ?? 0;
      return {
        ...item,
        paid,
        balance: Math.max(item.amount - paid, 0),
        status: statusOf(item, paid, today),
      };
    });

  const terms: FeeStatement['terms'] = [];
  for (const line of lines) {
    const group = terms.find((t) => t.term === line.term);
    if (group) group.lines.push(line);
    else terms.push({ term: line.term, lines: [line] });
  }

  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  return {
    terms,
    total: sum(lines.map((l) => l.amount)),
    paid: sum(lines.map((l) => Math.min(l.paid, l.amount))),
    outstanding: sum(lines.map((l) => l.balance)),
    overdue: sum(lines.filter((l) => l.status === 'overdue').map((l) => l.balance)),
    nextDue: lines.find((l) => l.balance > 0) ?? null,
  };
}
