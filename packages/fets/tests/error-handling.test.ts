import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HTTPError } from '@whatwg-node/server';
import { createRouter } from '../src/createRouter.ts';

describe('Error Handling', () => {
  it.skip('does not leak internal errors', async () => {
    const router = createRouter({}).route({
      path: '/test',
      method: 'GET',
      handler() {
        throw new Error('Some Internal Error');
      },
    });
    const response = await router.fetch('http://localhost:3000/test');
    assert.equal(response.status, 500);
    const result = await response.text();
    assert.equal(result, '');
  });
  it('handles HTTPError', async () => {
    const router = createRouter({}).route({
      path: '/test',
      method: 'GET',
      handler() {
        throw new HTTPError(
          412,
          'Some HTTP Error',
          {
            'x-foo': 'bar',
          },
          {
            extra: 'data',
          },
        );
      },
    });
    const response = await router.fetch('http://localhost:3000/test');
    assert.equal(response.status, 412);
    const result = await response.json();
    assert.partialDeepStrictEqual(result, {
      extra: 'data',
    });
    assert.equal(response.headers.get('x-foo'), 'bar');
  });
});
