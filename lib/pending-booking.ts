export const PENDING_BOOKING_TTL_MS = 2 * 60 * 60 * 1000;

export function isPendingBookingVisible(paymentState: string, createdAt: string, now = Date.now()) {
  if (paymentState === "paid") return true;
  if (paymentState !== "pending") return false;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now - created < PENDING_BOOKING_TTL_MS;
}

export function isStalePendingBooking(paymentState: string, createdAt: string, now = Date.now()) {
  return paymentState === "pending" && !isPendingBookingVisible(paymentState, createdAt, now);
}
