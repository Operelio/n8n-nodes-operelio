// What the nodes send to Operelio's API v1, and how its errors read. No n8n
// imports, so the logic is tested alone.

export const DEFAULT_BASE_URL = "https://operelio.com/api/v1";

/** The API's base URL from the credential, with no trailing slash. */
export function baseUrl(fromCredential: unknown): string {
  const given = typeof fromCredential === "string" ? fromCredential.trim() : "";
  return (given || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

/**
 * The Idempotency-Key for one item. A key the person gave wins. Otherwise
 * the execution's id plus the item's number: one execution can carry many
 * items, and a shared key would make Operelio answer "duplicate" for every
 * lead after the first. A re-run of the same execution sends the same keys,
 * so it sends each lead once.
 */
export function idempotencyKeyFor(given: unknown, executionId: string, itemIndex: number): string {
  const own = typeof given === "string" ? given.trim() : "";
  return own || `n8n:${executionId}:${itemIndex}`;
}

/** The lead's fields as one JSON object, from the node's name/value pairs.
 *  A pair with no name is skipped; a later pair with the same name wins. */
export function leadBody(pairs: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!Array.isArray(pairs)) return out;
  for (const p of pairs) {
    if (!p || typeof p !== "object") continue;
    const name = typeof (p as { name?: unknown }).name === "string" ? (p as { name: string }).name.trim() : "";
    if (!name) continue;
    const value = (p as { value?: unknown }).value;
    out[name] = value === undefined || value === null ? "" : String(value);
  }
  return out;
}

/** What a call's answer means: the body for a 2xx, else the status and
 *  Operelio's words for it (null when the body has none, e.g. a proxy's HTML
 *  page). The node reads the answer itself because the error n8n's request
 *  helper throws for a failed call keeps only "Request failed with status
 *  code 403", never the body that says why. */
export function readAnswer(statusCode: number, body: unknown): { ok: true; body: unknown } | { ok: false; status: number; message: string | null } {
  if (statusCode >= 200 && statusCode < 300) return { ok: true, body };
  return { ok: false, status: statusCode, message: describeOperelioError(statusCode, body) };
}

/** The HTTP status of a failed request, from the shapes n8n's request helper
 *  throws, or null when there is none (a network error). */
export function statusOf(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const e = error as { httpCode?: unknown; status?: unknown; response?: { status?: unknown }; cause?: unknown };
  for (const v of [e.response?.status, e.status, e.httpCode]) {
    const n = Number(v);
    if (Number.isInteger(n) && n >= 100 && n < 600) return n;
  }
  return e.cause && e.cause !== error ? statusOf(e.cause) : null;
}

/** Operelio's error as the node shows it, e.g.
 *  "[409] Your plan allows 50 automation connections (...). (connection_limit_reached)". */
export function describeOperelioError(status: number | null, body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const b = body as { error?: unknown; code?: unknown };
  if (typeof b.error !== "string" || !b.error) return null;
  const code = typeof b.code === "string" && b.code ? ` (${b.code})` : "";
  return `${status ? `[${status}] ` : ""}${b.error}${code}`;
}
