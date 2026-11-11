import type { FeeItem, Payment } from './api';

export type FeeStatus = 'paid' | 'partial' | 'due' | 'overdue';

export type FeeLine = FeeItem & {
  paid: number;
  balance: number; // still to pay, never below 0
  status: FeeStatus;
};

export type TermSummary = {
  term: string;
  lines: FeeLine[];
  total: number;
  balance: number;
  status: FeeStatus; // overdue if anything in the term is overdue
  nextDueDate: string | null; // earliest due date still unpaid in this term
};

export type FeeStatement = {
  terms: TermSummary[]; // in order of their first due date
  total: number;
  outstanding: number;
  // What the parent should pay now: every term with something late, or else the next
  // unpaid term. Matches the term rows, so the numbers agree on screen.
  toPay: {
    amount: number;
    terms: string[];
    overdueAmount: number; // part of amount already past its due date (0 if none)
    overdueSince: string | null;
    dueDate: string | null; // when the next unpaid item in those terms is due
  } | null;
};

function statusOf(total: number, paid: number, dueDate: string | null, today: string): FeeStatus {
  if (paid >= total) return 'paid';
  if (dueDate && dueDate < today) return 'overdue';
  return paid > 0 ? 'partial' : 'due';
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

// Works out what has been paid and what is left, per item and per term. Dates are
// yyyy-MM-dd, so plain string comparison orders them correctly.
export function buildStatement(items: FeeItem[], payments: Payment[], today: string): FeeStatement {
  const paidByItem = new Map<string, number>();
  for (const p of payments) {
    paidByItem.set(p.feeItemId, (paidByItem.get(p.feeItemId) ?? 0) + p.amount);
  }

  const lines: FeeLine[] = [...items]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .map((item) => {
      const paid = paidByItem.get(item.id) ?? 0;
      return {
        ...item,
        paid,
        balance: Math.max(item.amount - paid, 0),
        status: statusOf(item.amount, paid, item.dueDate, today),
      };
    });

  const terms: TermSummary[] = [];
  for (const term of [...new Set(lines.map((l) => l.term))]) {
    const termLines = lines.filter((l) => l.term === term);
    const unpaid = termLines.filter((l) => l.balance > 0);
    const total = sum(termLines.map((l) => l.amount));
    const balance = sum(unpaid.map((l) => l.balance));
    terms.push({
      term,
      lines: termLines,
      total,
      balance,
      status: unpaid.some((l) => l.status === 'overdue')
        ? 'overdue'
        : statusOf(total, total - balance, null, today),
      nextDueDate: unpaid[0]?.dueDate ?? null,
    });
  }

  const lateTerms = terms.filter((t) => t.status === 'overdue');
  const nextTerm = terms.find((t) => t.balance > 0);
  const payTerms = lateTerms.length ? lateTerms : nextTerm ? [nextTerm] : [];
  const late = payTerms.flatMap((t) => t.lines).filter((l) => l.status === 'overdue');
  const upcoming = payTerms
    .flatMap((t) => t.lines)
    .filter((l) => l.balance > 0 && l.status !== 'overdue');

  return {
    terms,
    total: sum(lines.map((l) => l.amount)),
    outstanding: sum(lines.map((l) => l.balance)),
    toPay: payTerms.length
      ? {
          amount: sum(payTerms.map((t) => t.balance)),
          terms: payTerms.map((t) => t.term),
          overdueAmount: sum(late.map((l) => l.balance)),
          overdueSince: late[0]?.dueDate ?? null,
          dueDate: upcoming[0]?.dueDate ?? null,
        }
      : null,
  };
}

export type PayOption = {
  kind: 'full' | 'overdue';
  amount: number;
  lines: FeeLine[]; // the fee items this payment covers (with what is left on each)
};

// What a parent can pay for a term: the whole balance, and — if only part of it is
// late — just the overdue part.
export function payOptions(term: TermSummary): { full: PayOption; overdue: PayOption | null } {
  const unpaid = term.lines.filter((l) => l.balance > 0);
  const late = unpaid.filter((l) => l.status === 'overdue');
  const lateAmount = sum(late.map((l) => l.balance));
  return {
    full: { kind: 'full', amount: term.balance, lines: unpaid },
    overdue:
      lateAmount > 0 && lateAmount < term.balance
        ? { kind: 'overdue', amount: lateAmount, lines: late }
        : null,
  };
}
