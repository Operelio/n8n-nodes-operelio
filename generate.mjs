// Writes nodes/shared/events.generated.ts: the Operelio Trigger's event list,
// checked against the event samples in integrations/samples (one per webhook
// event), so the trigger offers exactly the events Operelio sends. Each
// event's sample goes in too, as what the trigger's output looks like.
//
//   node integrations/n8n/generate.mjs          write the file
//   node integrations/n8n/generate.mjs --check  exit 1 if it differs
//
// Plain Node, no dependencies.

import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.resolve(here, "../samples");
const out = path.join(here, "nodes/shared/events.generated.ts");
const check = process.argv.includes("--check");

/** Every event a hook can get, with the words the event picker shows. */
const EVENTS = [
  { event: "lead.held", name: "Lead Held", description: "Starts when a trail holds a lead instead of pushing it. The lead shows why." },
  { event: "lead.pushed", name: "Lead Pushed", description: "Starts when a trail pushes a lead into your CRM." },
  { event: "run.completed", name: "Run Completed", description: "Starts when a trail run finishes: completed, parked, failed or canceled." },
  { event: "trail.paused", name: "Trail Paused", description: "Starts when a trail pauses by itself and needs attention." },
  { event: "meeting.booked", name: "Meeting Booked", description: "Starts when a lead books a call." },
  { event: "meeting.reminder_due", name: "Meeting Reminder Due", description: "Starts a day before a booked call, when its reminder is due. A call booked less than a day ahead gets none." },
  { event: "meeting.no_show", name: "Meeting No-Show", description: "Starts when a booked call is marked as a no-show." },
];

const sampled = readdirSync(samplesDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).filter((e) => e !== "webhook.test").sort();
const listed = EVENTS.map((e) => e.event).sort();
if (JSON.stringify(sampled) !== JSON.stringify(listed)) {
  process.stderr.write(`events differ from integrations/samples: samples ${sampled.join(", ")}; listed ${listed.join(", ")}\n`);
  process.exit(1);
}

const entries = EVENTS.map((e) => ({ ...e, sample: JSON.parse(readFileSync(path.join(samplesDir, `${e.event}.json`), "utf8")) }));
const text =
  "// Written by integrations/n8n/generate.mjs from integrations/samples. Don't edit by hand.\n\n" +
  "export const OPERELIO_EVENTS = " + JSON.stringify(entries, null, 2) + " as const;\n\n" +
  "export type OperelioEvent = (typeof OPERELIO_EVENTS)[number][\"event\"];\n";

if (check) {
  const now = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (now !== text) {
    process.stderr.write("nodes/shared/events.generated.ts differs: run node integrations/n8n/generate.mjs\n");
    process.exit(1);
  }
} else {
  writeFileSync(out, text);
  process.stdout.write(`wrote ${path.relative(process.cwd(), out)}\n`);
}
