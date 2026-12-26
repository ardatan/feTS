import { TypeGuard, type TSchema } from '@sinclair/typebox';
import { TypeCompiler, ValueErrorIterator, type ValueError } from '@sinclair/typebox/compiler';
import { Value } from '@sinclair/typebox/value';
import { HTTPError } from '@whatwg-node/server';
import type { RouterComponentsBase, RouterPlugin } from '../types.ts';
import { getHeadersObj } from './utils.ts';

type ValidateFn = <T>(data: T) => ValueErrorIterator;

function createValidateFn(schema: TSchema): ValidateFn {
  try {
    const validator = TypeCompiler.Compile(schema);
    return function getErrors(data: TSchema['static']) {
      return validator.Errors(data);
    };
  } catch (e) {
    return function getErrors(data: TSchema['static']) {
      return Value.Errors(schema, data);
    };
  }
}

function sanitizeError({ schema, type, ...error }: ValueError, name: string) {
  return {
    ...error,
    name,
  };
}

export function useTypeBox<TServerContext, TComponents extends RouterComponentsBase>({
  components = {} as TComponents,
}: {
  components?: TComponents;
} = {}): RouterPlugin<TServerContext, TComponents> {
  const validateFnBySchema = new WeakMap<any, ValidateFn>();

  function getValidateFn(schema: any) {
    let validateFn = validateFnBySchema.get(schema);
    if (!validateFn) {
      validateFn = createValidateFn({
        ...schema,
        components,
      });
      validateFnBySchema.set(schema, validateFn);
    }
    return validateFn;
  }
  return {
    onRouteHandle({ route: { schemas }, request }) {
      if (schemas?.request?.headers && TypeGuard.IsSchema(schemas.request.headers)) {
        const validateFn = getValidateFn(schemas.request.headers);
        const headersObj = getHeadersObj(request.headers as any);
        const errors = [...validateFn(headersObj)].map(error => sanitizeError(error, 'headers'));
        if (errors.length) {
          throw new HTTPError(
            400,
            'Bad Request',
            {
              'x-error-type': 'validation',
            },
            {
              errors,
            },
          );
        }
      }
      if (schemas?.request?.params && TypeGuard.IsSchema(schemas.request.params)) {
        const validateFn = getValidateFn(schemas.request.params);
        const errors = [...validateFn(request.params)].map(error => sanitizeError(error, 'params'));
        if (errors.length) {
          throw new HTTPError(
            400,
            'Bad Request',
            {
              'x-error-type': 'validation',
            },
            {
              errors,
            },
          );
        }
      }
      if (schemas?.request?.query && TypeGuard.IsSchema(schemas.request.query)) {
        // Query string values are always strings; coerce to schema types
        // (number/integer/boolean/etc.) before validation and handler access.
        const convertedQuery = Value.Convert(schemas.request.query, request.query);
        Object.defineProperty(request, 'query', {
          value: convertedQuery,
          configurable: true,
        });
        const validateFn = getValidateFn(schemas.request.query);
        const errors = [...validateFn(convertedQuery)].map(error => sanitizeError(error, 'query'));
        if (errors.length) {
          throw new HTTPError(
            400,
            'Bad Request',
            {
              'x-error-type': 'validation',
            },
            {
              errors,
            },
          );
        }
      }
      if (schemas?.request?.json && TypeGuard.IsSchema(schemas.request.json)) {
        const validateFn = getValidateFn(schemas.request.json);
        const origReqJsonMethod = request.json.bind(request);
        Object.defineProperty(request, 'json', {
          value: () =>
            origReqJsonMethod().then(jsonObj => {
              const errors = [...validateFn(jsonObj)].map(({ schema, type, ...error }) => ({
                name: 'json',
                ...error,
              }));
              if (errors.length) {
                throw new HTTPError(
                  400,
                  'Bad Request',
                  {
                    'x-error-type': 'validation',
                  },
                  {
                    errors,
                  },
                );
              }
              return jsonObj;
            }),
          configurable: true,
        });
      }
      if (schemas?.request?.formData && TypeGuard.IsSchema(schemas.request.formData)) {
        const validateFn = getValidateFn(schemas.request.formData);
        const origMethod = request.formData.bind(request);
        Object.defineProperty(request, 'formData', {
          configurable: true,
          value: () =>
            origMethod().then(formData => {
              const formDataObj: Record<string, FormDataEntryValue> = {};
              const jobs: Promise<void>[] = [];
              formData.forEach((value, key) => {
                if (value != null) {
                  if (typeof value === 'string') {
                    formDataObj[key] = value;
                  } else {
                    jobs.push(
                      value.arrayBuffer().then(buffer => {
                        const typedArray = isByteArray(buffer) ? buffer : new Uint8Array(buffer);
                        const binaryStrParts: string[] = [];
                        typedArray.forEach((byte, index) => {
                          binaryStrParts[index] = String.fromCharCode(byte);
                        });
                        formDataObj[key] = binaryStrParts.join('');
                      }),
                    );
                  }
                }
              });
              function handleErrors() {
                const errors = [...validateFn(formDataObj)].map(error =>
                  sanitizeError(error, 'formData'),
                );
                if (errors.length) {
                  throw new HTTPError(
                    400,
                    'Bad Request',
                    {
                      'x-error-type': 'validation',
                    },
                    {
                      errors,
                    },
                  );
                }
                return formDataObj;
              }
              if (jobs.length) {
                return Promise.all(jobs).then(handleErrors);
              }
              return handleErrors();
            }),
        });
      }
    },
  };
}

function isByteArray(value: any): value is {
  forEach: (callbackfn: (value: number, index: number) => void) => void;
} {
  return value?.forEach != null;
}
