// This OpenAPI schema has `parameters` under each endpoint in `paths` instead of method objects
// And it also has `v1.User` schema which has dots in it
import { createClient, type NormalizeOAS } from '../../src/index.ts';
import type exampleOAS2 from './fixtures/example-oas2.ts';

const client = createClient<NormalizeOAS<typeof exampleOAS2>>({});

const res = await client['/api/v1/user/{userID}'].get({
  params: {
    userID: '1',
  },
});

if (!res.ok) {
  const error = await res.json();
  throw new Error(`Failed to get user: ${error.msg} (${error.request_id})`);
}

const user = await res.json();
console.log(user.id);
