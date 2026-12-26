import { createClient, type NormalizeOAS } from '../../src/index.ts';
import exampleExclusiveOas from './fixtures/example-exclusive-oas.ts';

const client = createClient<NormalizeOAS<typeof exampleExclusiveOas>>({});

const res = await client['/minmaxtest'].post({
  json: {
    sequence: 1,
  },
});

if (res.ok) {
  const successBody = await res.json();
  console.log(successBody.sequence);
}
