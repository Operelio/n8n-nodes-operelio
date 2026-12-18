// The trigger's memory of delivery ids it has already run, so a delivery
// Operelio sends again (a retry after a slow answer) starts the workflow once.
// The list lives in the node's workflow static data, which n8n saves after
// each production delivery; it keeps the newest SEEN_CAP ids.

export const SEEN_CAP = 100;

/**
 * True when `id` is already in `seen`. Otherwise adds it, drops the oldest ids
 * past `cap`, and returns false. A missing or empty id is never treated as
 * seen and isn't stored.
 */
export function seenBefore(seen: string[], id: unknown, cap = SEEN_CAP): boolean {
  if (typeof id !== "string" || id === "") return false;
  if (seen.includes(id)) return true;
  seen.push(id);
  if (seen.length > cap) seen.splice(0, seen.length - cap);
  return false;
}

/**
 * A node subtitle that shows an option's display name, not its value, e.g.
 * "Lead Held" for "lead.held". n8n evaluates it as an expression.
 */
export function subtitleExpression(parameter: string, options: ReadonlyArray<{ name: string; value: string }>): string {
  const names = Object.fromEntries(options.map((o) => [o.value, o.name]));
  return `={{ (${JSON.stringify(names)})[$parameter[${JSON.stringify(parameter)}]] }}`;
}
