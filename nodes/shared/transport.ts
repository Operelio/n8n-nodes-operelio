// One call to Operelio's API v1 with the node's credential. Errors come back
// as Operelio's own words and code, e.g. "[404] No trail with this id in this
// workspace. (trail_not_found)". The key is added by the credential and never
// read here, so it can't reach an error, a log or an output item.

import { NodeApiError, type IDataObject, type IExecuteFunctions, type IHookFunctions, type IHttpRequestMethods, type ILoadOptionsFunctions, type JsonObject } from "n8n-workflow";
import { baseUrl, readAnswer } from "./requests";

type Ctx = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

export async function operelioRequest(
  this: Ctx,
  method: IHttpRequestMethods,
  path: string,
  body?: IDataObject,
  headers?: Record<string, string>,
): Promise<IDataObject> {
  const credentials = await this.getCredentials("operelioApi");
  // A failed call is answered, not thrown, so its status and Operelio's words
  // are read here (readAnswer says why). Only a call with no answer at all,
  // such as a network error, throws.
  const res = (await this.helpers.httpRequestWithAuthentication.call(this, "operelioApi", {
    method,
    url: baseUrl(credentials.baseUrl) + path,
    ...(body ? { body } : {}),
    ...(headers ? { headers } : {}),
    json: true,
    ignoreHttpStatusErrors: true,
    returnFullResponse: true,
  })) as { body: unknown; statusCode: number };
  const answer = readAnswer(res.statusCode, res.body);
  if (answer.ok) return answer.body as IDataObject;
  const httpCode = String(answer.status);
  // With no words from Operelio, n8n's own line for the status stands.
  throw new NodeApiError(this.getNode(), { httpCode } as JsonObject, answer.message ? { message: answer.message, httpCode } : { httpCode });
}
