// Starts a workflow on one Operelio event, through Operelio's REST hooks.
// Turning the workflow on POSTs /hooks with n8n's webhook URL, the event and
// owner "n8n" (a Zapier, Make and n8n connection on the plan; the key must be
// one made for n8n, or Operelio refuses the hook with 403), and keeps the
// hook's id and signing secret in the node's static data. Turning it off
// DELETEs /hooks/{id}; a 404 means the hook is already gone (Operelio deletes
// a hook whose URL answers 410). Each delivery's signature is checked before
// the workflow starts, and a delivery whose id the trigger ran recently is
// answered 200 without starting it again (shared/seen.ts).

import {
  NodeConnectionTypes,
  type IHookFunctions,
  type INodeType,
  type INodeTypeDescription,
  type IWebhookFunctions,
  type IWebhookResponseData,
} from "n8n-workflow";
import { OPERELIO_EVENTS } from "../shared/events.generated";
import { statusOf } from "../shared/requests";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER, checkSignature } from "../shared/signature";
import { SEEN_CAP, seenBefore, subtitleExpression } from "../shared/seen";
import { operelioRequest } from "../shared/transport";

export class OperelioTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Operelio Trigger",
    name: "operelioTrigger",
    icon: { light: "file:../../icons/operelio.svg", dark: "file:../../icons/operelio.dark.svg" },
    group: ["trigger"],
    version: 1,
    subtitle: subtitleExpression("event", OPERELIO_EVENTS.map((e) => ({ name: e.name, value: e.event }))),
    description: "Starts the workflow when a lead, trail run or booked call event happens in Operelio",
    defaults: { name: "Operelio Trigger" },
    inputs: [],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "operelioApi", required: true }],
    webhooks: [{ name: "default", httpMethod: "POST", responseMode: "onReceived", path: "webhook" }],
    properties: [
      {
        displayName: "Event",
        name: "event",
        type: "options",
        required: true,
        default: "lead.pushed",
        options: OPERELIO_EVENTS.map((e) => ({ name: e.name, value: e.event, description: e.description })),
      },
    ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        return typeof this.getWorkflowStaticData("node").hookId === "string";
      },

      async create(this: IHookFunctions): Promise<boolean> {
        const url = this.getNodeWebhookUrl("default");
        const event = this.getNodeParameter("event") as string;
        if (!url) return false;
        const made = await operelioRequest.call(this, "POST", "/hooks", { url, event, owner: "n8n" });
        const hook = made.hook as { id?: unknown } | undefined;
        if (typeof hook?.id !== "string" || typeof made.secret !== "string") return false;
        const data = this.getWorkflowStaticData("node");
        data.hookId = hook.id;
        data.secret = made.secret;
        return true;
      },

      async delete(this: IHookFunctions): Promise<boolean> {
        const data = this.getWorkflowStaticData("node");
        if (typeof data.hookId === "string") {
          try {
            await operelioRequest.call(this, "DELETE", `/hooks/${encodeURIComponent(data.hookId)}`);
          } catch (error) {
            if (statusOf(error) !== 404) return false;
          }
        }
        delete data.hookId;
        delete data.secret;
        delete data.seenIds;
        return true;
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const req = this.getRequestObject();
    const raw = (req as unknown as { rawBody?: Buffer }).rawBody;
    const secret = this.getWorkflowStaticData("node").secret;
    const check = checkSignature(
      typeof secret === "string" ? secret : "",
      req.header(TIMESTAMP_HEADER),
      req.header(SIGNATURE_HEADER),
      raw ? raw.toString("utf8") : "",
      Math.floor(Date.now() / 1000),
    );
    if (check !== "ok") {
      this.getResponseObject().status(401).json({ error: `Signature check failed: ${check}.` });
      return { noWebhookResponse: true };
    }
    const body = this.getBodyData();
    const data = this.getWorkflowStaticData("node");
    const seen = Array.isArray(data.seenIds) ? (data.seenIds as string[]) : [];
    const repeat = seenBefore(seen, body.id, SEEN_CAP);
    data.seenIds = seen;
    if (repeat) {
      this.getResponseObject().status(200).json({ received: true, repeat: true });
      return { noWebhookResponse: true };
    }
    return { workflowData: [this.helpers.returnJsonArray(body)] };
  }
}
