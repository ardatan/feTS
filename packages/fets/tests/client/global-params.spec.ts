import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createClient, createRouter, Response } from '../../src/index.ts';

describe('Client Global Params', () => {
  it('should pass global params', async () => {
    const router = createRouter().route({
      path: '/test',
      method: 'GET',
      handler: req =>
        Response.json({
          headers: Object.fromEntries(req.headers.entries()),
          query: req.query,
        }),
    });
    const client = createClient<typeof router>({
      endpoint: 'http://localhost:3000',
      fetchFn: router.fetch,
      globalParams: {
        headers: {
          'x-api-key': '123',
        },
        query: {
          foo: 'bar',
        },
      },
    });

    const res = await client['/test'].get();

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.headers['x-api-key'], '123');
    assert.equal(data.query['foo'], 'bar');
  });

  it('should apply RequestInit fields from globalParams', async () => {
    let seenCredentials: RequestCredentials | undefined;
    const router = createRouter().route({
      path: '/test',
      method: 'GET',
      handler: () => new Response(null, { status: 204 }),
    });
    const client = createClient<typeof router>({
      endpoint: 'http://localhost:3000',
      fetchFn: async (_input, init) => {
        seenCredentials = init?.credentials;
        return new Response(null, { status: 204 });
      },
      globalParams: {
        credentials: 'include',
      },
    });

    await client['/test'].get();

    assert.equal(seenCredentials, 'include');
  });

  it('should let per-request RequestInit override globalParams', async () => {
    let seenCredentials: RequestCredentials | undefined;
    const router = createRouter().route({
      path: '/test',
      method: 'GET',
      handler: () => new Response(null, { status: 204 }),
    });
    const client = createClient<typeof router>({
      endpoint: 'http://localhost:3000',
      fetchFn: async (_input, init) => {
        seenCredentials = init?.credentials;
        return new Response(null, { status: 204 });
      },
      globalParams: {
        credentials: 'include',
      },
    });

    await client['/test'].get({
      credentials: 'omit',
    });

    assert.equal(seenCredentials, 'omit');
  });
});
