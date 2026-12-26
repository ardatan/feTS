import { createHook, executionAsyncId } from 'node:async_hooks';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { finished } from 'node:stream/promises';
import vm from 'node:vm';

const bundlePath = process.argv[2];
const testFile = process.argv[3];

if (!bundlePath || !testFile) {
  console.error('Usage: node --expose-gc scripts/run-one-unit-test.mjs <bundle> <test-file>');
  process.exit(2);
}

if (typeof global.gc !== 'function') {
  console.error('Leak detection requires node --expose-gc');
  process.exit(2);
}

const require = createRequire(testFile);
const ignoredAsyncTypes = new Set(['PROMISE', 'PIPEWRAP', 'TTYWRAP', 'TickObject', 'Microtask']);
const asyncResources = new Map();
createHook({
  init(asyncId, type) {
    asyncResources.set(asyncId, type);
  },
  destroy(asyncId) {
    asyncResources.delete(asyncId);
  },
}).enable();

function openResources() {
  return new Promise(resolve => {
    setImmediate(() => {
      const current = executionAsyncId();
      const leftovers = [];
      for (const [asyncId, type] of asyncResources) {
        if (asyncId !== current && !ignoredAsyncTypes.has(type)) {
          leftovers.push(type);
        }
      }
      resolve(leftovers);
    });
  });
}

async function contextWasCollected(ref) {
  const weak = new WeakRef(ref.value);
  ref.value = null;
  global.gc();
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setImmediate(resolve));
  }
  global.gc();
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setImmediate(resolve));
  }
  if (weak.deref() != null) {
    const v8 = await import('node:v8');
    const snapshot = v8.getHeapSnapshot();
    snapshot.resume();
    await finished(snapshot);
    global.gc();
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setImmediate(resolve));
    }
    global.gc();
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setImmediate(resolve));
    }
  }
  return weak.deref() == null;
}

const ref = { value: null };
let totals = { passed: 0, failed: 1, skipped: 0 };
let loadError = null;

await (async () => {
  const sandbox = {
    require,
    console,
    process,
    Buffer,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    setImmediate,
    clearImmediate,
    queueMicrotask,
    fetch,
    Request,
    Response,
    Headers,
    FormData,
    Blob,
    File,
    AbortController,
    AbortSignal,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    structuredClone,
    crypto,
    performance,
    atob,
    btoa,
    EventTarget,
    Event,
    DOMException,
    MessageChannel,
    MessagePort,
    BroadcastChannel,
  };
  const context = vm.createContext(sandbox);
  context.global = context;
  context.globalThis = context;
  ref.value = context;
  try {
    vm.runInContext(fs.readFileSync(bundlePath, 'utf8'), context, { filename: testFile });
    const result = await context.__fetsRunTests();
    totals = {
      passed: Number(result.passed),
      failed: Number(result.failed),
      skipped: Number(result.skipped),
    };
    context.__fetsDisposeTests();
  } catch (error) {
    loadError = String(error && error.stack ? error.stack : error);
  }
})();

await new Promise(resolve => setTimeout(resolve, 100));
const resources = await openResources();
const leaked = !(await contextWasCollected(ref));

if (loadError) {
  console.error(loadError);
}
if (resources.length > 0) {
  console.error(`Open handles in ${testFile}:`);
  for (const resource of resources) {
    console.error(`- ${resource}`);
  }
}
if (leaked) {
  console.error(`A leak was detected in ${testFile}`);
  console.error('The test environment was still reachable after the file finished.');
}

console.error(
  `FETS_RESULT ${JSON.stringify({
    passed: totals.passed,
    failed: totals.failed,
    skipped: totals.skipped,
    leaked,
    openHandles: resources.length,
    loadError: loadError != null,
  })}`,
);

process.exit(loadError || totals.failed || leaked || resources.length > 0 ? 1 : 0);
