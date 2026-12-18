// Checks Operelio-Signature on a delivery, the way apps/web/lib/webhooks/sign.ts
// makes it: "v1=" and the hex HMAC-SHA256 of "<timestamp>.<raw body>", keyed
// with the hook's whole "whsec_..." secret. A timestamp more than 5 minutes
// from this clock is refused, as Operelio's developer guide tells receivers,
// so a captured delivery can't be replayed later. Operelio signs each retry
// again with a new timestamp. No n8n imports, so the logic is tested alone.

import { createHmac, timingSafeEqual } from "node:crypto";

export const SIGNATURE_HEADER = "operelio-signature";
export const TIMESTAMP_HEADER = "operelio-timestamp";
export const SIGNATURE_WINDOW_SECONDS = 300;

export type SignatureCheck = "ok" | "missing" | "stale" | "bad";

export function checkSignature(
  secret: string,
  timestamp: string | undefined,
  signature: string | undefined,
  rawBody: string,
  nowSeconds: number,
): SignatureCheck {
  if (!secret || !timestamp || !signature) return "missing";
  if (!/^\d{1,12}$/.test(timestamp)) return "bad";
  if (Math.abs(nowSeconds - Number(timestamp)) > SIGNATURE_WINDOW_SECONDS) return "stale";
  const expected = Buffer.from("v1=" + createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected) ? "ok" : "bad";
}
