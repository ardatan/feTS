import { createClient, type NormalizeOAS } from '../../src/index.ts';
import oas from './fixtures/large-oas.ts';

export const client = createClient<NormalizeOAS<typeof oas>>({
  endpoint: 'http://localhost:3000/api',
});

const usersRes = await client['/users'].get();

if (!usersRes.ok) {
  throw new Error('Failed to get users');
}

const usersResJson = await usersRes.json();
console.log(usersResJson.users[0].id);
