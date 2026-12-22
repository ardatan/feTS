import { stringify as qsStringify, type IStringifyOptions } from 'qs';
import { fetch, FormData } from '@whatwg-node/fetch';
import { iterateAsyncVoid } from '@whatwg-node/server';
import { EMPTY_OBJECT } from '../plugins/utils.ts';
import type { HTTPMethod } from '../typed-fetch.ts';
import type { OpenAPIDocument, Router, SecurityScheme } from '../types.ts';
import { isBlob } from '../utils.ts';
import { createClientTypedResponsePromise } from './clientResponse.ts';
import type {
  ClientMethod,
  ClientOnFetchHookPayload,
  ClientOnRequestInitPayload,
  ClientOnResponseHookPayload,
  ClientOptions,
  ClientOptionsWithStrictEndpoint,
  ClientPlugin,
  ClientRequestParams,
  OASClient,
  OASSecurityParams,
  OnFetchHook,
  OnRequestInitHook,
  OnResponseHook,
} from './types.ts';

const qsOptions: IStringifyOptions = {
  indices: false,
  arrayFormat: 'repeat',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ClientValidationError extends Error implements AggregateError {
  readonly path: string;
  readonly method: HTTPMethod;
  errors: any[];
  response: Response;

  constructor(path: string, method: HTTPMethod, errors: any[], response: Response) {
    super(`Validation failed for ${method} ${path}`);
    this.path = path;
    this.method = method;
    this.errors = errors;
    this.response = response;
  }

  [Symbol.iterator]() {
    return this.errors[Symbol.iterator]();
  }
}

function useValidationErrors(): ClientPlugin {
  return {
    onResponse({ path, method, response }) {
      if (response.status === 400 && response.headers.get('x-error-type') === 'validation') {
        return response.json().then(resJson => {
          if (resJson.errors) {
            throw new ClientValidationError(path, method, resJson.errors, response);
          }
        });
      }
    },
  };
}

/**
 * Create a client for an OpenAPI document
 * You need to pass the imported OpenAPI document as a generic
 *
 * We recommend using the `NormalizeOAS` type to normalize the OpenAPI document
 *
 * @see https://fets.dev/client/quick-start#usage-with-existing-rest-api
 *
 * @example
 * ```ts
 * import { createClient, type NormalizeOAS } from 'fets';
 * import type oas from './oas.ts';
 *
 * const client = createClient<NormalizeOAS<typeof oas>>({});
 * ```
 */
export function createClient<
  const TOAS extends OpenAPIDocument & {
    components: { securitySchemes: Record<string, SecurityScheme> };
  },
>(
  options: Omit<ClientOptionsWithStrictEndpoint<TOAS>, 'globalParams'> & {
    globalParams: OASSecurityParams<
      TOAS['components']['securitySchemes'][keyof TOAS['components']['securitySchemes']]
    >;
  },
): OASClient<TOAS, false>;
/**
 * Create a client for an OpenAPI document
 * You need to pass the imported OpenAPI document as a generic
 *
 * We recommend using the `NormalizeOAS` type to normalize the OpenAPI document
 *
 * @see https://fets.dev/client/quick-start#usage-with-existing-rest-api
 *
 * @example
 * ```ts
 * import { createClient, type NormalizeOAS } from 'fets';
 * import type oas from './oas.ts';
 *
 * const client = createClient<NormalizeOAS<typeof oas>>({});
 * ```
 */
export function createClient<const TOAS extends OpenAPIDocument>(
  options: ClientOptionsWithStrictEndpoint<TOAS>,
): OASClient<TOAS>;
/**
 * Create a client from a typed `Router`
 *
 * @see https://fets.dev/client/quick-start#usage-with-fets-server
 */
export function createClient<const TRouter extends Router<any, any, any>>(
  options: ClientOptions,
): TRouter['__client'];
export function createClient({
  endpoint,
  fetchFn = fetch,
  plugins = [],
  globalParams,
}: ClientOptions) {
  plugins.unshift(useValidationErrors());
  const onRequestInitHooks: OnRequestInitHook[] = [];
  const onFetchHooks: OnFetchHook[] = [];
  const onResponseHooks: OnResponseHook[] = [];
  for (const plugin of plugins) {
    if (plugin.onRequestInit) {
      onRequestInitHooks.push(plugin.onRequestInit);
    }
    if (plugin.onFetch) {
      onFetchHooks.push(plugin.onFetch);
    }
    if (plugin.onResponse) {
      onResponseHooks.push(plugin.onResponse);
    }
  }
  return new Proxy(EMPTY_OBJECT, {
    get(_target, path: string) {
      return new Proxy(EMPTY_OBJECT, {
        get(_target, method: HTTPMethod): ClientMethod {
          async function clientMethod(requestParams: ClientRequestParams = {}) {
            // Merge globalParams with the current requestParams
            if (globalParams) {
              const {
                headers: globalHeaders,
                query: globalQuery,
                params: globalPathParams,
                json: globalJson,
                formData: globalFormData,
                formUrlEncoded: globalFormUrlEncoded,
                ...globalRequestInit
              } = globalParams;

              if (globalHeaders) {
                requestParams.headers = {
                  ...globalHeaders,
                  ...requestParams.headers,
                };
              }
              if (globalQuery) {
                requestParams.query = {
                  ...globalQuery,
                  ...requestParams.query,
                };
              }
              if (globalPathParams) {
                requestParams.params = {
                  ...globalPathParams,
                  ...requestParams.params,
                };
              }
              if (globalJson) {
                requestParams.json = {
                  ...globalJson,
                  ...requestParams.json,
                };
              }
              if (globalFormData) {
                requestParams.formData = {
                  ...globalFormData,
                  ...requestParams.formData,
                };
              }
              if (globalFormUrlEncoded) {
                requestParams.formUrlEncoded = {
                  ...globalFormUrlEncoded,
                  ...requestParams.formUrlEncoded,
                };
              }

              // Apply remaining RequestInit fields (credentials, mode, etc.)
              // Per-request values win over global ones.
              requestParams = {
                ...globalRequestInit,
                ...requestParams,
              };
            }

            const {
              headers = {},
              params: paramsBody,
              json: jsonBody,
              formData: formDataBody,
              formUrlEncoded: formUrlEncodedBody,
              query: queryBody,
              ...requestInitByUser
            } = requestParams;

            if (paramsBody) {
              for (const pathParamKey in paramsBody) {
                const value = paramsBody[pathParamKey];
                // Use != null so falsy values like 0, false, and "" are still substituted
                if (value != null) {
                  const encodedValue = encodeURIComponent(value);
                  // Replace every `{name}` occurrence (string replaceAll)
                  path = path.replaceAll(`{${pathParamKey}}`, encodedValue);
                  // Replace `:name` only as a whole token so `:id` / `:user` do not match
                  // inside `:idx` / `:user-id` (hyphen is part of the parameter name)
                  path = path.replace(
                    new RegExp(`:${escapeRegExp(pathParamKey)}(?![\\w-])`, 'g'),
                    encodedValue,
                  );
                }
              }
            }
            if (!path.startsWith('/') && !path.startsWith('http')) {
              path = `/${path}`;
            }

            const requestInit: RequestInit & { headers: Record<string, string> } = {
              ...requestInitByUser,
              method: method.toUpperCase(),
              headers,
            };

            if (jsonBody) {
              requestInit.body = JSON.stringify(jsonBody);
              headers['Content-Type'] = 'application/json';
            }

            if (formDataBody) {
              requestInit.body = new FormData();
              for (const key in formDataBody) {
                const value = formDataBody[key];
                if (value != null) {
                  requestInit.body.append(key, isBlob(value) ? value : value.toString());
                }
              }
            }

            if (formUrlEncodedBody) {
              requestInit.body = qsStringify(formUrlEncodedBody, qsOptions);
              requestInit.headers['Content-Type'] = 'application/x-www-form-urlencoded';
            }

            let response: Response | undefined;

            if (onRequestInitHooks.length) {
              const onRequestParamsHookPayload: ClientOnRequestInitPayload = {
                path,
                method,
                requestParams,
                requestInit,
                endResponse(res) {
                  response = res;
                },
              };

              await iterateAsyncVoid(onRequestInitHooks, onRequestParamsHook =>
                onRequestParamsHook(onRequestParamsHookPayload),
              );
            }

            if (response == null) {
              let finalUrl = path;
              if (endpoint && !path.startsWith('http')) {
                finalUrl = `${endpoint}${path}`;
              }
              if (queryBody) {
                const searchParams = qsStringify(queryBody, qsOptions);
                if (finalUrl.includes('?')) {
                  finalUrl += '&' + searchParams;
                } else {
                  finalUrl += '?' + searchParams;
                }
              }

              let currentFetchFn = fetchFn;

              if (onFetchHooks.length > 0) {
                const onFetchHookPayload: ClientOnFetchHookPayload = {
                  url: finalUrl,
                  init: requestInit as RequestInit,
                  fetchFn: currentFetchFn,
                  setFetchFn(newFetchFn) {
                    currentFetchFn = newFetchFn;
                  },
                };

                await iterateAsyncVoid(onFetchHooks, onFetchHook =>
                  onFetchHook(onFetchHookPayload),
                );
              }

              response = await currentFetchFn(finalUrl, requestInit);
            }

            if (onResponseHooks.length > 0) {
              const onResponsePayload: ClientOnResponseHookPayload = {
                path,
                method,
                requestParams,
                requestInit,
                response,
              };

              await iterateAsyncVoid(onResponseHooks, onResponseHook =>
                onResponseHook(onResponsePayload),
              );
            }
            return response;
          }
          return function wrappedClientMethod(requestParams: ClientRequestParams = {}) {
            return createClientTypedResponsePromise(clientMethod(requestParams));
          };
        },
      });
    },
  });
}
