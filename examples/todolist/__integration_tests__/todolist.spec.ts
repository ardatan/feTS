import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { globalAgent } from 'node:http';
import { after, before, describe, it } from 'node:test';
import { us_socket_local_port } from 'uWebSockets.js';
import { fetch } from '@whatwg-node/fetch';
import { app } from '../src/app.ts';

const expectedOpenAPI = JSON.parse(
  readFileSync(new URL('./todolist.openapi.json', import.meta.url), 'utf8'),
);

describe('TodoList', () => {
  let port: number;
  before(async () => {
    await new Promise<void>((resolve, reject) => {
      app.listen(0, listenSocket => {
        if (!listenSocket) {
          reject(new Error('Failed to start the server'));
          return;
        }
        port = us_socket_local_port(listenSocket);
        resolve();
      });
    });
  });
  after(() => {
    app.close();
    globalAgent.destroy();
  });
  it('should work', async () => {
    const response = await fetch(`http://localhost:${port}/todos`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  });
  it('should show Swagger UI', async () => {
    const response = await fetch(`http://localhost:${port}/docs`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'text/html');
    assert.equal((await response.text()).includes('<title>SwaggerUI</title>'), true);
  });
  it('should expose OpenAPI document', async () => {
    const response = await fetch(`http://localhost:${port}/openapi.json`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type')?.includes('application/json'), true);
    assert.deepEqual(await response.json(), expectedOpenAPI);
  });
});
