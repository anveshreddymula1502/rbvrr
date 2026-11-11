# Fees and UPI payments

How fees work in RBVRR, and what the school office does until the admin panel (plan step
4.1) has proper screens for it.

## How a parent pays

1. The Fees tab shows **To pay** (the term that needs attention) and a **Pay** button.
2. If part of the term is overdue, the parent chooses the full term balance or only the
   overdue part (otherwise this step is skipped).
3. A **Review payment** screen shows the child, term, each fee being paid, the total, who is
   being paid and the reference note. **Pay with UPI app** opens their UPI app (GPay,
   PhonePe, Paytm, BHIM …) with the school's UPI ID, the amount and a note such as
   `RB2022001 Term 2` (admission number + term). "Paying from another phone or app?" shows
   the UPI ID, amount and note to copy.
4. After paying, the parent enters the **12-digit UPI reference number (UTR)** from their
   UPI app. This creates a **payment claim** that shows as "waiting for the school to confirm",
   and the app returns to where the payment started.
5. The office finds that UTR in the bank statement and **confirms** it. The claim becomes real
   fee payments with receipt numbers, which the parent sees under Receipts. If it cannot be
   found, the office **rejects** it with a reason, and the parent is asked to contact the office.

There is no payment gateway: the app is not told by the bank whether a payment succeeded.
That is why every UPI payment is checked by the office before it counts.

## Before the pilot

- Set the school's **merchant UPI ID** (on the school's current account; most banks give one
  free). Personal UPI IDs are often blocked for pre-filled payments above ₹2,000.
  The demo data uses `demo.rbvrr@upi`, which is **not a real account**.
- Set it in the `school` table, columns `upi_id` and `upi_name` (Supabase Studio → Table
  editor → school), or with SQL:

  ```sql
  update public.school set upi_id = 'yourschool@bank', upi_name = 'RBVRR High School';
  ```

  If `upi_id` is empty, the app hides the Pay button and says to pay at the office.

## Confirming or rejecting payments (until the admin panel exists)

In Supabase Studio, open the **SQL editor** and run:

```sql
-- See what is waiting
select c.created_at, s.full_name, s.admission_no, c.term, c.amount, c.utr, c.id
from public.fee_payment_claims c
join public.students s on s.id = c.student_id
where c.status = 'pending'
order by c.created_at;

-- The UTR is in the bank statement: record it (creates receipts automatically)
select public.confirm_fee_claim('<claim id>');

-- The UTR is not in the bank statement
select public.reject_fee_claim('<claim id>', 'No matching payment found in the bank statement.');
```

`confirm_fee_claim` pays off that term's unpaid fee items, oldest due date first, with mode
UPI and `UPI ref <UTR>` in the note. It refuses a claim larger than what is due for the term.
Each UTR can only be submitted once.

## Payments made at the office

Cash, cheque or card payments go straight into `fee_payments` (one row per receipt) until the
admin panel has a form for it. Receipt numbers (`RCPT-000001` …) are created automatically.
