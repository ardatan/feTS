import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createClient, type NormalizeOAS } from '../src/index.ts';
import type clientQuerySerializationOAS from './client/fixtures/example-client-query-serialization-oas.ts';

type NormalizedOAS = NormalizeOAS<typeof clientQuerySerializationOAS>;

describe('Client Abort', () => {
  it('should abort the request', async () => {
    const client = createClient<NormalizedOAS>({
      endpoint: 'https://postman-echo.com',
      fetchFn: (_input, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal;
          if (signal == null) {
            reject(new Error('Expected an abort signal'));
            return;
          }

          const abort = () => {
            reject(
              signal.reason ??
                Object.assign(new Error('The request was aborted'), { name: 'AbortError' }),
            );
          };

          if (signal.aborted) {
            abort();
            return;
          }

          signal.addEventListener('abort', abort, { once: true });
        }),
    });

    const controller = new AbortController();
    const responsePromise = client['/get'].get({ signal: controller.signal });
    controller.abort();

    try {
      await responsePromise;
      throw new Error('The request should have been aborted');
    } catch (e: any) {
      assert.equal(['TimeoutError', 'AbortError'].includes(e.name), true);
    }
  });
});
