import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createClient, createRouter, Response } from '../../src/index.ts';

describe('Client HTTP method casing', () => {
  it('should send PATCH method in uppercase', async () => {
    let capturedMethod: string | undefined;

    const router = createRouter().route({
      path: '/test',
      method: 'PATCH',
      handler: req => {
        capturedMethod = req.method;
        return Response.json({ ok: true });
      },
    });

    const client = createClient<typeof router>({
      endpoint: 'http://localhost:3000',
      fetchFn: router.fetch,
    });

    const res = await client['/test'].patch();

    assert.equal(res.status, 200);
    assert.equal(capturedMethod, 'PATCH');
  });
});
