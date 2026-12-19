import assert from "node:assert/strict";
import test from "node:test";

import { bookingCompleteUrl, buildCheckoutPayUrl, nextCheckoutStep, parsePaymentReport, paymentLooksSettled, paymentSessionClosed } from "./_lib.ts";
import { shouldConvertCheckoutReturn } from "../../../lib/checkout-return.ts";

test("hosted checkout redirects only when webhooks=true and the return URL has no query", () => {
  const redirectUrl = "https://abhi-kiya.vercel.app/app/booking/complete";
  const checkout = new URL(
    buildCheckoutPayUrl({
      host: "https://sandbox.api.getsafepay.com",
      environment: "sandbox",
      tracker: "track_demo",
      orderId: "bk_demo",
      redirectUrl,
      cancelUrl: "https://abhi-kiya.vercel.app/app/booking/cancelled?order_id=bk_demo",
    }),
  );

  assert.equal(checkout.origin + checkout.pathname, "https://sandbox.api.getsafepay.com/checkout/pay");
  assert.equal(checkout.searchParams.get("webhooks"), "true");
  assert.equal(checkout.searchParams.get("source"), "custom");
  assert.equal(checkout.searchParams.get("beacon"), "track_demo");
  assert.equal(checkout.searchParams.get("order_id"), "bk_demo");

  const redirect = new URL(checkout.searchParams.get("redirect_url") ?? "");
  assert.equal(redirect.toString(), redirectUrl);
  assert.equal(redirect.search, "");
});

test("a return link carries the tracker and does not imply the payment is paid", () => {
  const url = new URL(bookingCompleteUrl("https://abhi-kiya.vercel.app", "track_demo"));
  assert.equal(url.pathname, "/app/booking/complete");
  assert.equal(url.searchParams.get("tracker"), "track_demo");
  assert.equal(url.searchParams.get("sig"), null);
});

test("an existing unpaid booking can continue to checkout without a second booking", () => {
  const pending = { paymentState: "pending", tracker: "track_old" };
  assert.equal(nextCheckoutStep(null, null), "create");
  assert.equal(nextCheckoutStep({ paymentState: "paid", tracker: "track_old" }, null), "resume");
  assert.equal(nextCheckoutStep({ paymentState: "paid", tracker: null }, null), "blocked");
  assert.equal(nextCheckoutStep(pending, null), "continue");
  assert.equal(nextCheckoutStep(pending, { verified: true, status: "TRACKER_ENDED" }), "resume");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_ENDED" }), "review");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_STARTED" }), "continue");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_EXPIRED" }), "replace");
  assert.equal(nextCheckoutStep(pending, { verified: false, status: "TRACKER_CANCELLED" }), "replace");
  assert.equal(nextCheckoutStep({ paymentState: "pending", tracker: null }, null), "replace");
  assert.equal(nextCheckoutStep({ paymentState: "cancelled", tracker: "track_old" }, null), "blocked");
});

test("a closed unpaid session can start a replacement checkout on the same booking", () => {
  assert.equal(paymentSessionClosed("TRACKER_EXPIRED"), true);
  assert.equal(paymentSessionClosed(" tracker_cancelled "), true);
  assert.equal(paymentSessionClosed("TRACKER_STARTED"), false);
  assert.equal(paymentSessionClosed("TRACKER_ENDED"), false);
});

test("only a settled payment of the booking amount counts as confirmed", () => {
  assert.equal(paymentLooksSettled("TRACKER_ENDED"), true);
  assert.equal(paymentLooksSettled(" tracker_ended "), true);
  assert.equal(paymentLooksSettled("TRACKER_STARTED"), false);
  assert.equal(paymentLooksSettled(""), false);
});

test("a settled reporter payload confirms a Rs 50 booking in either documented shape", () => {
  const flat = parsePaymentReport(
    { data: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: 5000 } } } },
    "track_demo",
  );
  const nested = parsePaymentReport(
    { data: { tracker: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: "50" } } } } },
    "track_demo",
  );
  const started = parsePaymentReport({ data: { state: "TRACKER_STARTED", purchase_totals: { quote_amount: { amount: 5000 } } } }, "track_demo");
  const wrongAmount = parsePaymentReport(
    { data: { state: "TRACKER_ENDED", purchase_totals: { quote_amount: { amount: 10000 } } } },
    "track_demo",
  );

  assert.equal(flat.verified, true);
  assert.equal(nested.verified, true);
  assert.equal(started.verified, false);
  assert.equal(wrongAmount.verified, false);
});

test("checkout POST returns are converted, and app framework POSTs are left alone", () => {
  const headers = (values: Record<string, string>) => ({
    get(name: string) {
      return values[name.toLowerCase()] ?? null;
    },
  });

  assert.equal(shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({})), true);
  assert.equal(shouldConvertCheckoutReturn("GET", "/app/booking/complete", headers({})), false);
  assert.equal(
    shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({ "next-action": "abc123" })),
    false,
  );
  assert.equal(shouldConvertCheckoutReturn("POST", "/app/booking/complete", headers({ rsc: "1" })), false);
});
