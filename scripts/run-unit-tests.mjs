import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const testsRoot = path.join(root, 'packages/fets/tests');
const harness = path.join(root, 'scripts/unit-test-harness.mjs');
const childScript = path.join(root, 'scripts/run-one-unit-test.mjs');
const fileTimeoutMs = 60_000;

function collectTestFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectTestFiles(fullPath, files);
    } else if (/\.(spec|test)\.ts$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function runChild(bundlePath, testFile) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--expose-gc', childScript, bundlePath, testFile], {
      cwd: root,
      stdio: ['ignore', 'inherit', 'pipe'],
      env: process.env,
    });
    let stderr = '';
    let pending = '';
    child.stderr.on('data', chunk => {
      pending += chunk.toString();
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) {
        stderr += `${line}\n`;
        if (!line.startsWith('FETS_RESULT ')) {
          process.stderr.write(`${line}\n`);
        }
      }
    });
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`Timed out after ${fileTimeoutMs}ms: ${path.relative(root, testFile)}`));
    }, fileTimeoutMs);
    child.on('error', error => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', code => {
      clearTimeout(timer);
      if (pending) {
        stderr += pending;
        if (!pending.startsWith('FETS_RESULT ')) {
          process.stderr.write(pending);
        }
      }
      const match = stderr.match(/FETS_RESULT (\{.*\})/);
      resolve({
        code: code ?? 1,
        result: match ? JSON.parse(match[1]) : null,
      });
    });
  });
}

const files = collectTestFiles(testsRoot).sort();
if (files.length === 0) {
  console.error('No unit test files found');
  process.exit(1);
}

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fets-unit-'));
const totals = { files: 0, passed: 0, failed: 0, skipped: 0, leaked: 0, openHandles: 0 };
let failed = false;

try {
  for (const testFile of files) {
    const relative = path.relative(root, testFile);
    const bundlePath = path.join(tempDir, `${relative.replaceAll(path.sep, '_')}.js`);
    console.log(`\n${relative}`);
    try {
      await build({
        entryPoints: [testFile],
        bundle: true,
        platform: 'node',
        format: 'iife',
        outfile: bundlePath,
        alias: { 'node:test': harness },
        target: 'node22',
        logLevel: 'error',
        absWorkingDir: root,
      });
    } catch (error) {
      failed = true;
      totals.files += 1;
      console.error(error instanceof Error ? error.message : error);
      continue;
    }

    const { code, result } = await runChild(bundlePath, testFile);
    totals.files += 1;
    if (result) {
      totals.passed += result.passed;
      totals.failed += result.failed;
      totals.skipped += result.skipped;
      if (result.leaked) {
        totals.leaked += 1;
      }
      totals.openHandles += result.openHandles;
    }
    if (code !== 0 || !result) {
      failed = true;
    }
  }
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

console.log(
  `\nUnit tests: ${totals.files} files, ${totals.passed} passed, ${totals.failed} failed, ${totals.skipped} skipped`,
);
console.log(`Leak check: ${totals.leaked === 0 ? 'passed' : `${totals.leaked} file(s) leaked`}`);
console.log(
  `Open handles: ${totals.openHandles === 0 ? 'none' : `${totals.openHandles} remaining`}`,
);

process.exit(failed ? 1 : 0);
