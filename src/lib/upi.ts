// A standard UPI payment link (NPCI "upi://pay"). Opening it shows the parent's UPI app
// (GPay, PhonePe, Paytm, BHIM ...) with the payee, amount and note filled in.
// No payment gateway: the app is not told whether the payment succeeded.

type Input = {
  upiId: string; // payee address, e.g. school@bank
  payeeName: string;
  amount: number; // rupees
  note: string; // shows in the school's bank statement, e.g. "RB2022001 Term 2"
};

export function buildUpiLink({ upiId, payeeName, amount, note }: Input): string {
  const params = [
    ['pa', upiId],
    ['pn', payeeName],
    ['am', amount.toFixed(2)],
    ['cu', 'INR'],
    ['tn', note.slice(0, 50)], // some UPI apps cut longer notes
  ];
  return `upi://pay?${params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
}

// The 12-digit reference a UPI app shows after paying (called UTR or UPI Ref No.).
export const UTR_PATTERN = /^\d{12}$/;
