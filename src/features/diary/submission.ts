export interface CashEntryInput {
  customerAccountId: string;
  amount: string;
  cashReceivedAt: string;
  notes?: string;
}

export function prepareCashEntry(input: CashEntryInput, idempotencyKey: string) {
  if (!input.customerAccountId.trim()) throw new Error("Select a customer.");
  const amount = input.amount.trim();
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount) || Number(amount) < 1000 || Number(amount) > 5000) {
    throw new Error("Enter an amount from ₹1,000 to ₹5,000 with at most two decimal places.");
  }
  const receivedAt = new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(input.cashReceivedAt) ? input.cashReceivedAt : `${input.cashReceivedAt}+05:30`);
  if (Number.isNaN(receivedAt.getTime())) throw new Error("Enter a valid cash collection date.");
  if (!idempotencyKey.trim()) throw new Error("Please try again.");
  const [rupees, paise = ""] = input.amount.trim().split(".");
  const notes = input.notes?.trim();
  return {
    customerAccountId: input.customerAccountId,
    amount: `${rupees}.${paise.padEnd(2, "0")}`,
    cashReceivedAt: receivedAt.toISOString(),
    ...(notes ? { notes } : {}),
    idempotencyKey,
  };
}
