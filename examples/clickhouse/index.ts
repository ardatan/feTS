import { createClient, type NormalizeOAS } from 'fets';
import type clickhouseOas from './clickhouse-oas.ts';

const clickhouseClient = createClient<NormalizeOAS<typeof clickhouseOas>>({
  endpoint: 'https://api.clickhouse.cloud',
});

async function main() {
  const res = await clickhouseClient['/v1/organizations/{organizationId}/services/{serviceId}'].get(
    {
      params: {
        organizationId: 'orgId',
        serviceId: 'svcId',
      },
      headers: {
        Authorization: 'Basic {token}',
      },
    },
  );
  if (!res.ok) {
    const errBody = await res.json();
    throw new Error(`Request failed: ${errBody.error} : ${errBody.status}`);
  }
  const body = await res.json();
  console.log(body);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
