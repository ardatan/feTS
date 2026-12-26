import { exec } from 'child_process';
import { promises as fsPromises } from 'fs';
import { promisify } from 'util';

export { fsPromises };
export const execPromise = promisify(exec);

export async function getCommitId() {
  const { stdout } = await execPromise('git rev-parse HEAD');
  return (process.env.COMMIT_ID || stdout).toString().trim();
}

export async function waitForEndpoint(
  endpoint: string,
  retries: number,
  timeout = 10000,
): Promise<boolean> {
  let lastResponseText: string | undefined;
  for (let attempt = 1; attempt <= retries; attempt++) {
    console.info(`\tℹ️ Trying to connect to ${endpoint} (attempt ${attempt}/${retries})...`);
    try {
      const r = await fetch(endpoint, {
        method: 'GET',
        headers: {
          accept: 'text/html',
        },
      });

      lastResponseText = await r.text();

      if (!r.ok) {
        throw new Error(`⚠️ Endpoint not ready yet, status code is ${r.status} ${r.statusText}`);
      }

      if (lastResponseText.includes('Vercel')) {
        throw new Error(`⚠️ Endpoint not ready yet, response text includes "Vercel"`);
      }

      if (lastResponseText.includes('Azure')) {
        throw new Error(`⚠️ Endpoint not ready yet, response text includes "Azure"`);
      }

      console.log(`\t✅ Endpoint is ready!`);
      return true;
    } catch (e: any) {
      console.warn(
        `ℹ️ Failed to connect to endpoint: ${endpoint}, waiting ${timeout}ms...`,
        e.message,
      );

      await new Promise(resolve => setTimeout(resolve, timeout));
    }
  }

  throw new Error(
    `⚠️ Failed to connect to endpoint: ${endpoint} (attempts: ${retries}) and last response was: ${lastResponseText}`,
  );
}

export function env(name: string): string {
  const envVar = process.env[name];
  if (!envVar) {
    throw new Error(`⚠️ Environment variable ${name} not set`);
  }

  return envVar;
}

export async function assertIndex(endpoint: string) {
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      accept: 'text/html',
    },
  });

  const html = await response.text();

  console.log(`ℹ️ Received for ${endpoint}: ${html}`);

  const contentType = response.headers.get('Content-Type');
  if (contentType == null || !contentType.startsWith('text/html')) {
    throw new Error(`⚠️ Expected 'text/html', but received ${contentType} for ${response.url}`);
  }

  if (!html.includes('Platform Agnostic Server')) {
    throw new Error(`⚠️ Failed to locate HTML; ${html}`);
  }

  console.log(`\t✅ Index page is available`);
}

export async function assertGreetings(endpoint: string) {
  const response = await fetch(endpoint + '/greetings/pulumi', {
    method: 'GET',
    headers: {
      accept: 'application/json',
    },
  });

  const text = await response.text();

  console.log(`ℹ️ Received for ${endpoint + '/greetings/pulumi'}: ${text}`);

  const contentType = response.headers.get('Content-Type');
  if (contentType == null || !contentType.startsWith('application/json')) {
    throw new Error(
      `⚠️ Expected 'application/json', but received ${contentType} for ${response.url}`,
    );
  }

  let json: any;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`⚠️ Failed to parse JSON; ${text}`);
  }

  if (json.message !== 'Hello pulumi!') {
    throw new Error(`⚠️ Unexpected message for greetings; ${text}`);
  }

  console.log(`\t✅ '/greetings/:name' is available`);
}

export async function assertBye(endpoint: string) {
  const response = await fetch(endpoint + '/bye', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'pulumi',
    }),
  });

  const text = await response.text();

  console.log(`ℹ️ Received for ${endpoint + '/bye'}: ${text}`);

  const contentType = response.headers.get('Content-Type');
  if (contentType == null || !contentType.startsWith('application/json')) {
    throw new Error(
      `⚠️ Expected 'application/json', but received ${contentType} for ${response.url}`,
    );
  }

  let json: any;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`⚠️ Failed to parse JSON; ${text}`);
  }

  if (json.message !== 'Bye pulumi!') {
    throw new Error(`⚠️ Unexpected message for bye; ${text}`);
  }

  console.log(`\t✅ '/bye' endpoint is available`);
}

function isTransientCloudflareMiss(reason: unknown): boolean {
  const text = reason instanceof Error ? reason.message : String(reason);
  return (
    text.includes('workers_dev_script_not_found') ||
    text.includes('Error 1042') ||
    text.includes('No Workers script was found') ||
    text.includes('Page not found')
  );
}

export async function assertDeployedEndpoint(url: string) {
  await waitForEndpoint(url, 5, 10000);
  const attempts = 5;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const results = await Promise.allSettled([
      assertIndex(url),
      assertGreetings(url),
      assertBye(url),
    ]);
    const failures = results.filter(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    if (failures.length === 0) {
      return;
    }
    failures.forEach(result => {
      console.error(result.reason);
    });
    const transient = failures.every(result => isTransientCloudflareMiss(result.reason));
    if (!transient || attempt === attempts) {
      throw new Error('⚠️ Some tests failed');
    }
    console.warn(
      `ℹ️ Transient Cloudflare edge miss, retrying endpoint checks (attempt ${attempt}/${attempts})...`,
    );
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  throw new Error('⚠️ Some tests failed');
}
