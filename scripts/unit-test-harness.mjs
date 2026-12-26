const root = { name: 'root', suites: [], tests: [] };
let current = root;

export function describe(name, fn) {
  const suite = { name, suites: [], tests: [] };
  current.suites.push(suite);
  const previous = current;
  current = suite;
  try {
    fn();
  } finally {
    current = previous;
  }
}

export function it(name, fn) {
  current.tests.push({ name, fn, skip: false });
}

it.skip = function skip(name, fn) {
  current.tests.push({ name, fn, skip: true });
};

function clearSuite(suite) {
  for (const test of suite.tests) {
    test.fn = null;
  }
  for (const child of suite.suites) {
    clearSuite(child);
  }
  suite.tests = [];
  suite.suites = [];
}

async function runSuite(suite, indent, totals) {
  if (suite !== root) {
    console.log(`${indent}${suite.name}`);
  }
  const nextIndent = suite === root ? indent : `${indent}  `;
  for (const test of suite.tests) {
    if (test.skip) {
      totals.skipped += 1;
      console.log(`${nextIndent}- ${test.name} # SKIP`);
      continue;
    }
    try {
      await test.fn();
      totals.passed += 1;
      console.log(`${nextIndent}✔ ${test.name}`);
    } catch (error) {
      totals.failed += 1;
      console.log(`${nextIndent}✖ ${test.name}`);
      console.error(error);
    }
  }
  for (const child of suite.suites) {
    await runSuite(child, nextIndent, totals);
  }
}

globalThis.__fetsRunTests = async function runTests() {
  const totals = { passed: 0, failed: 0, skipped: 0 };
  await runSuite(root, '', totals);
  return totals;
};

globalThis.__fetsDisposeTests = function disposeTests() {
  clearSuite(root);
  globalThis.__fetsRunTests = null;
  globalThis.__fetsDisposeTests = null;
};
