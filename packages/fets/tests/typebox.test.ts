import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { File, FormData } from '@whatwg-node/fetch';
import { createRouter, Response, Type } from '../src/index.ts';
import { registerFormats } from '../src/plugins/formats.ts';

describe('TypeBox', () => {
  const router = createRouter({}).route({
    path: '/test',
    method: 'POST',
    schemas: {
      request: {
        json: Type.Object({
          foo: Type.String(),
          bar: Type.Number(),
        }),
        formData: Type.Object({
          file: Type.String({
            format: 'binary',
            maxLength: 10,
          }),
          description: Type.String({
            minLength: 10,
          }),
        }),
        headers: Type.Object({
          authorization: Type.String({
            pattern: '^Bearer .+$',
          }),
        }),
      },
      responses: {
        200: Type.Object({
          baz: Type.String(),
        }),
      },
    },
    async handler(request) {
      await request.formData();
      return Response.json({
        baz: '123',
        foo: 123,
      });
    },
  });
  it('should return errors correctly for json request', async () => {
    const response = await router.fetch('http://localhost:3000/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic 123',
      },
      body: JSON.stringify({
        foo: 123,
        bar: '123',
        baz: true,
      }),
    });

    const resultJson = await response.json();
    assert.equal(
      resultJson.errors.some(
        (error: { path?: string; message?: string; name?: string; value?: string }) =>
          error.path === '/authorization' &&
          error.name === 'headers' &&
          error.message === "Expected string to match '^Bearer .+$'" &&
          error.value === 'Basic 123',
      ),
      true,
    );
    assert.equal(response.status, 400);
  });
  it('should return errors correctly for form data request', async () => {
    const formData = new FormData();
    formData.append('file', new File(['Hello World!'], 'hello.txt'));
    formData.append('description', 'HI!');
    const response = await router.fetch('http://localhost:3000/test', {
      method: 'POST',
      body: formData,
      headers: {
        authorization: 'Bearer 123',
      },
    });
    const resultJson = await response.json();
    assert.partialDeepStrictEqual(resultJson, {
      errors: [
        {
          message: 'Expected string length less or equal to 10',
          name: 'formData',
          path: '/file',
          value: 'Hello World!',
        },
        {
          message: "Unknown format 'binary'",
          name: 'formData',
          path: '/file',
          value: 'Hello World!',
        },
        {
          message: 'Expected string length greater or equal to 10',
          name: 'formData',
          path: '/description',
          value: 'HI!',
        },
      ],
    });
    assert.equal(response.status, 400);
  });
  it('should handle empty responses', async () => {
    const response = await router.fetch('http://localhost:3000/test', {
      method: 'POST',
    });
    assert.equal(response.status, 400);
    const resultJson = await response.json();
    assert.partialDeepStrictEqual(resultJson, {
      errors: [
        {
          message: 'Expected required property',
          name: 'headers',
          path: '/authorization',
        },
        {
          message: 'Expected string',
          name: 'headers',
          path: '/authorization',
        },
      ],
    });
  });
  it('applies body validation', async () => {
    const router = createRouter().route({
      path: '/lol',
      method: 'POST',
      schemas: {
        request: {
          json: Type.Object({
            id: Type.String(),
          }),
        },
      },
      async handler(request) {
        await request.json();
        return Response.json({
          foo: 'If you see this validation for body is not working.',
        });
      },
    });

    const response = await router.fetch('http://localhost:3000/lol', {
      method: 'POST',
      body: JSON.stringify({
        name: 'kek',
      }),
    });

    assert.deepEqual(response.status, 400);
  });
  it('skips validating with non typebox schemas', async () => {
    const router = createRouter().route({
      path: '/lol',
      method: 'POST',
      schemas: {
        request: {
          json: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
            },
          },
        },
      },
      async handler(request) {
        await request.json();
        return Response.json({
          foo: 'If you see this validation for body is not working.',
        });
      },
    });

    const response = await router.fetch('http://localhost:3000/lol', {
      method: 'POST',
      body: JSON.stringify({
        name: 'kek',
      }),
    });

    assert.deepEqual(response.status, 200);
  });
  it('validates the string formats', async () => {
    registerFormats();
    const router = createRouter().route({
      path: '/hello',
      method: 'POST',
      schemas: {
        request: {
          json: Type.Object({
            id: Type.String({
              format: 'uuid',
            }),
          }),
        },
      },
      async handler(request) {
        const { id } = await request.json();
        return Response.json({
          message: `Hello ${id}!`,
        });
      },
    });

    const response = await router.fetch('http://localhost:3000/hello', {
      method: 'POST',
      body: JSON.stringify({
        id: '123',
      }),
    });

    assert.deepEqual(response.status, 400);

    const resultJson = await response.json();
    assert.partialDeepStrictEqual(resultJson, {
      errors: [
        {
          message: "Expected string to match 'uuid' format",
          name: 'json',
          path: '/id',
          value: '123',
        },
      ],
    });

    const validResponse = await router.fetch('http://localhost:3000/hello', {
      method: 'POST',
      body: JSON.stringify({
        id: '123e4567-e89b-12d3-a456-426614174000',
      }),
    });

    const validResultJson = await validResponse.json();
    assert.partialDeepStrictEqual(validResultJson, {
      message: 'Hello 123e4567-e89b-12d3-a456-426614174000!',
    });
  });
  it('should validate query parameters', async () => {
    const router = createRouter().route({
      path: '/hello',
      method: 'GET',
      schemas: {
        request: {
          query: Type.Object({
            name: Type.String(),
          }),
        },
      },
      handler(request) {
        const { name } = request.query;
        return Response.json({
          message: `Hello ${name}!`,
        });
      },
    });

    const response = await router.fetch('http://localhost:3000/hello');

    assert.deepEqual(response.status, 400);

    const resultJson = await response.json();
    assert.partialDeepStrictEqual(resultJson, {
      errors: [
        {
          message: 'Expected required property',
          name: 'query',
          path: '/name',
        },
        {
          message: 'Expected string',
          name: 'query',
          path: '/name',
        },
      ],
    });

    const validResponse = await router.fetch('http://localhost:3000/hello?name=world');

    assert.deepEqual(validResponse.status, 200);

    const validResultJson = await validResponse.json();
    assert.partialDeepStrictEqual(validResultJson, {
      message: 'Hello world!',
    });
  });
  it('coerces numeric and boolean query parameters', async () => {
    const router = createRouter().route({
      path: '/items',
      method: 'GET',
      schemas: {
        request: {
          query: Type.Object({
            limit: Type.Number(),
            offset: Type.Integer(),
            active: Type.Boolean(),
          }),
        },
      },
      handler(request) {
        const { limit, offset, active } = request.query;
        return Response.json({
          limit,
          offset,
          active,
          types: {
            limit: typeof limit,
            offset: typeof offset,
            active: typeof active,
          },
        });
      },
    });

    const response = await router.fetch(
      'http://localhost:3000/items?limit=10&offset=5&active=true',
    );

    assert.deepEqual(response.status, 200);
    assert.deepEqual(await response.json(), {
      limit: 10,
      offset: 5,
      active: true,
      types: {
        limit: 'number',
        offset: 'number',
        active: 'boolean',
      },
    });
  });
});
