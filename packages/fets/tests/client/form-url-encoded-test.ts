import { createClient, type NormalizeOAS } from '../../src/index.ts';
import type formUrlEncodedOas from './fixtures/example-form-url-encoded.oas.ts';

const client = createClient<NormalizeOAS<typeof formUrlEncodedOas>>({});

const res = await client['/test'].post({
  formUrlEncoded: {
    name: 'test',
    age: 18,
  },
});

if (!res.ok) {
  throw new Error('not ok');
}
