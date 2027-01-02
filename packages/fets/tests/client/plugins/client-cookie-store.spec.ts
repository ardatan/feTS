import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CookieStore } from '@whatwg-node/cookie-store';
import { Headers, Response } from '@whatwg-node/fetch';
import { createClient } from '../../../src/client/createClient.ts';
import { useClientCookieStore } from '../../../src/client/plugins/useClientCookieStore.ts';

describe('useClientCookieStore', () => {
  it('should work', async () => {
    const cookieStore = new CookieStore('foo=bar');
    let receivedCookie = '';
    const client = createClient<any>({
      endpoint: 'http://localhost:3000',
      async fetchFn(_, init) {
        const headers = new Headers(init?.headers);
        receivedCookie = headers.get('cookie') ?? '';
        return new Response('test', {
          status: 200,
          headers: {
            'set-cookie': 'test=1',
          },
        });
      },
      plugins: [useClientCookieStore(cookieStore)],
    });
    await client['/test'].get();
    assert.equal(receivedCookie, 'foo=bar');
    const responseCookie = await cookieStore.get('test');
    assert.equal(responseCookie?.value, '1');
  });
});
