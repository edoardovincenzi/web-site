import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  // The production policy intentionally excludes Fast Refresh and debug tooling.
  if (process.env.NODE_ENV === "development") return NextResponse.next();

  const nonce = randomBytes(16).toString("base64");
  const reportOnly = process.env.CSP_REPORT_ONLY === "1";
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
    "object-src 'none'",
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'self' https://liteanalytics.com/lite.js`,
    "script-src-attr 'none'",
    "style-src 'self'",
    // The demos render calculated widths, transforms and delays as style attributes.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "manifest-src 'self'",
    "connect-src 'self' https://liteanalytics.com/queue",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  // Next.js reads the request CSP to nonce the scripts it generates during rendering.
  requestHeaders.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (reportOnly) {
    response.headers.set("Content-Security-Policy-Report-Only", `${policy}; require-trusted-types-for 'script'`);
  } else {
    response.headers.set("Content-Security-Policy", policy);
  }
  return response;
}

// The homepage already renders per request for language selection.
export const config = { matcher: "/" };
