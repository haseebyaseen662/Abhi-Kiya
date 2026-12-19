import { NextResponse, type NextRequest } from "next/server";

import { shouldConvertCheckoutReturn } from "@/lib/checkout-return";
import { updateSession } from "@/lib/supabase/proxy";

function bookingReturn(request: NextRequest) {
  const target = request.nextUrl.clone();
  const contentType = request.headers.get("content-type") ?? "";

  return (async () => {
    try {
      if (contentType.includes("application/json")) {
        const json = (await request.json()) as Record<string, unknown>;
        for (const [key, value] of Object.entries(json)) {
          if (typeof value === "string" && value) target.searchParams.set(key, value);
        }
      } else {
        const form = await request.formData();
        form.forEach((value, key) => {
          if (typeof value === "string" && value) target.searchParams.set(key, value);
        });
      }
    } catch {
      return NextResponse.redirect(target, 303);
    }

    return NextResponse.redirect(target, 303);
  })();
}

export async function proxy(request: NextRequest) {
  if (shouldConvertCheckoutReturn(request.method, request.nextUrl.pathname, request.headers)) {
    return bookingReturn(request);
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
