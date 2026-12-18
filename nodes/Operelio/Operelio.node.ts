// Sends a lead to an Operelio trail (POST /trails/{id}/leads) and finds leads
// by email (POST /leads/find, the address in the body, never in a URL).

import {
  NodeApiError,
  NodeConnectionTypes,
  NodeOperationError,
  type IDataObject,
  type IExecuteFunctions,
  type ILoadOptionsFunctions,
  type INodeExecutionData,
  type INodePropertyOptions,
  type INodeType,
  type INodeTypeDescription,
} from "n8n-workflow";
import { idempotencyKeyFor, leadBody } from "../shared/requests";
import { subtitleExpression } from "../shared/seen";
import { operelioRequest } from "../shared/transport";

const OPERATIONS = [
  { name: "Send to Trail", value: "send", action: "Send a lead to a trail", description: "Send one lead to a trail, which reads it and runs its steps" },
  { name: "Find by Email", value: "find", action: "Find leads by email", description: "Find leads from the last 90 days by their email address" },
];

export class Operelio implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Operelio",
    name: "operelio",
    icon: { light: "file:../../icons/operelio.svg", dark: "file:../../icons/operelio.dark.svg" },
    group: ["output"],
    version: 1,
    subtitle: subtitleExpression("operation", OPERATIONS),
    description: "Send leads to a trail and find leads by email",
    defaults: { name: "Operelio" },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    usableAsTool: true,
    credentials: [{ name: "operelioApi", required: true }],
    properties: [
      {
        displayName: "Resource",
        name: "resource",
        type: "options",
        noDataExpression: true,
        options: [{ name: "Lead", value: "lead" }],
        default: "lead",
      },
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["lead"] } },
        options: OPERATIONS,
        default: "send",
      },
      {
        displayName: "Trail Name or ID",
        name: "trailId",
        type: "options",
        typeOptions: { loadOptionsMethod: "getTrails" },
        required: true,
        default: "",
        displayOptions: { show: { operation: ["send"] } },
        description: 'The trail that reads the lead and runs its steps. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
      },
      {
        displayName: "Lead Fields",
        name: "fields",
        type: "fixedCollection",
        typeOptions: { multipleValues: true },
        placeholder: "Add Field",
        default: {},
        displayOptions: { show: { operation: ["send"] } },
        description: "Each field's name and value, such as email, first_name or company",
        options: [
          {
            name: "field",
            displayName: "Field",
            values: [
              { displayName: "Name", name: "name", type: "string", default: "" },
              { displayName: "Value", name: "value", type: "string", default: "" },
            ],
          },
        ],
      },
      {
        displayName: "Idempotency Key",
        name: "idempotencyKey",
        type: "string",
        default: "",
        displayOptions: { show: { operation: ["send"] } },
        description: "The same key sends the lead once, however many times the node runs. Leave empty to use this execution's ID and the item's number.",
      },
      {
        displayName: "Email",
        name: "email",
        type: "string",
        placeholder: "name@email.com",
        required: true,
        default: "",
        displayOptions: { show: { operation: ["find"] } },
        description: "The email address to look for. A lead can take a moment to show after it arrives, so one sent seconds ago may not appear yet.",
      },
    ],
  };

  methods = {
    loadOptions: {
      async getTrails(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
        const res = await operelioRequest.call(this, "GET", "/trails");
        const trails = Array.isArray(res.data) ? (res.data as IDataObject[]) : [];
        return trails.map((t) => ({ name: String(t.name), value: String(t.id) }));
      },
    },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const out: INodeExecutionData[] = [];
    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter("operation", i) as string;
        if (operation === "send") {
          const trailId = this.getNodeParameter("trailId", i) as string;
          const pairs = this.getNodeParameter("fields.field", i, []);
          const key = idempotencyKeyFor(this.getNodeParameter("idempotencyKey", i, ""), this.getExecutionId(), i);
          const sent = await operelioRequest.call(this, "POST", `/trails/${encodeURIComponent(trailId)}/leads`, leadBody(pairs), { "Idempotency-Key": key });
          out.push({ json: sent, pairedItem: { item: i } });
        } else {
          const email = this.getNodeParameter("email", i) as string;
          const found = await operelioRequest.call(this, "POST", "/leads/find", { email });
          for (const lead of Array.isArray(found.data) ? (found.data as IDataObject[]) : []) out.push({ json: lead, pairedItem: { item: i } });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
          continue;
        }
        // operelioRequest already throws NodeApiError with Operelio's own
        // words; anything else (a bad parameter) becomes a NodeOperationError.
        throw error instanceof NodeApiError || error instanceof NodeOperationError
          ? error
          : new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
      }
    }
    return [out];
  }
}
