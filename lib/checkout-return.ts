/** Next.js posts Server Actions and RSC requests to the current page URL. */
export function isAppFrameworkPost(headers: { get(name: string): string | null }) {
  return Boolean(
    headers.get("next-action") ||
      headers.get("rsc") ||
      headers.get("next-router-state-tree") ||
      headers.get("next-router-prefetch"),
  );
}

/** Hosted checkout may POST back to the booking return URL. App framework POSTs must pass through. */
export function shouldConvertCheckoutReturn(
  method: string,
  pathname: string,
  headers: { get(name: string): string | null },
) {
  return method === "POST" && pathname === "/app/booking/complete" && !isAppFrameworkPost(headers);
}
