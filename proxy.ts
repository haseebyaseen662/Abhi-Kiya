import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  if (request.method !== "POST" || request.nextUrl.pathname !== "/app/booking/complete") {
    return NextResponse.next();
  }

  const target = request.nextUrl.clone();
  const contentType = request.headers.get("content-type") ?? "";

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
}

export const config = {
  matcher: "/app/booking/complete",
};
