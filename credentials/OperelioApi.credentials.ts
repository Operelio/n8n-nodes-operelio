import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from "n8n-workflow";
import { DEFAULT_BASE_URL } from "../nodes/shared/requests";

/**
 * An Operelio API key, sent as Authorization: Bearer. Checked with GET /trails,
 * which any key that can read passes: no API read says what a key was made for,
 * so a key not made for n8n passes here and is refused (403, in Operelio's
 * words) when a trigger is turned on.
 */
export class OperelioApi implements ICredentialType {
  name = "operelioApi";

  displayName = "Operelio API";

  documentationUrl = "https://github.com/Operelio/n8n-nodes-operelio#credentials";

  icon = { light: "file:../icons/operelio.svg", dark: "file:../icons/operelio.dark.svg" } as const;

  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      name: "apiKey",
      type: "string",
      typeOptions: { password: true },
      required: true,
      default: "",
      description: "In Operelio, go to Integrations, API keys, and make a key for n8n with read and write access.",
    },
    {
      displayName: "API URL",
      name: "baseUrl",
      type: "string",
      default: DEFAULT_BASE_URL,
      description: "Leave as it is unless Operelio asks you to change it.",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: { headers: { Authorization: "=Bearer {{$credentials.apiKey}}" } },
  };

  test: ICredentialTestRequest = {
    request: { baseURL: "={{$credentials.baseUrl}}", url: "/trails" },
  };
}
