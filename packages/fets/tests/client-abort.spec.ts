import { createClient, type NormalizeOAS } from 'fets';
import type clientQuerySerializationOAS from './client/fixtures/example-client-query-serialization-oas';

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

    try {
      await client['/get'].get({ signal: AbortSignal.timeout(1) });
      throw new Error('The request should have been aborted');
    } catch (e: any) {
      expect(['TimeoutError', 'AbortError']).toContain(e.name);
    }
  });
});
