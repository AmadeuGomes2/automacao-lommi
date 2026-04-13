import { spawn } from 'child_process';
import { readFile, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..', '..');

const TIMEOUT_MS = parseInt(process.env.MCP_TIMEOUT ?? '120000', 10);

/**
 * Runs Playwright tests via CLI and returns structured results.
 *
 * @param {{ file?: string, grep?: string|null, project?: string }} options
 * @returns {Promise<{ passed: boolean, tests: Array, duration: number, rawError: string }>}
 */
export async function runPlaywrightTests(options = {}) {
  const { file, grep, project = 'chromium' } = options;
  const reportPath = path.join(ROOT, 'test-results', `mcp-${Date.now()}.json`);

  const args = ['playwright', 'test'];
  if (file)    args.push(path.join(ROOT, file));
  if (grep)    args.push('--grep', grep);
  args.push(`--project=${project}`);
  args.push('--reporter=json');

  const env = {
    ...process.env,
    PLAYWRIGHT_JSON_OUTPUT_NAME: reportPath,
  };

  logger.info('Running playwright', { args: args.slice(2), reportPath });

  const startTime = Date.now();
  let stderr = '';

  const exitCode = await new Promise((resolve) => {
    const proc = spawn('npx', args, { cwd: ROOT, env, shell: true });

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    const timer = setTimeout(() => {
      proc.kill();
      resolve(124); // timeout exit code
    }, TIMEOUT_MS);

    proc.on('close', (code) => {
      clearTimeout(timer);
      resolve(code ?? 1);
    });
  });

  const duration = Date.now() - startTime;

  // Parse JSON report written by PLAYWRIGHT_JSON_OUTPUT_NAME
  let report = null;
  if (existsSync(reportPath)) {
    try {
      const raw = await readFile(reportPath, 'utf-8');
      report = JSON.parse(raw);
    } catch (e) {
      logger.warn('Could not parse JSON report', { error: e.message });
    }
    await unlink(reportPath).catch(() => {});
  }

  if (exitCode === 124) {
    return { passed: false, tests: [], duration, rawError: 'Timeout: test execution exceeded limit' };
  }

  if (!report) {
    return {
      passed: false,
      tests:  [],
      duration,
      rawError: `No report generated. Exit code: ${exitCode}. Stderr:\n${stderr}`,
    };
  }

  const tests = extractTests(report);
  const passed = tests.every((t) => t.status === 'passed');

  return { passed, tests, duration, rawError: '' };
}

/**
 * Extracts a flat array of test results from a Playwright JSON report.
 */
function extractTests(report) {
  const results = [];

  function walkSuites(suites) {
    for (const suite of suites ?? []) {
      for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
          const result = test.results?.[0] ?? {};
          const status = result.status === 'passed' ? 'passed' : 'failed';

          const screenshots = (result.attachments ?? [])
            .filter((a) => a.contentType?.startsWith('image/'))
            .map((a) => a.path ?? a.body);

          const errors = (result.errors ?? []).map((e) => e.message ?? String(e));

          results.push({
            name:        spec.title,
            status,
            duration:    result.duration ?? 0,
            error:       errors.join('\n') || null,
            screenshot:  screenshots[0] ?? null,
          });
        }
      }
      walkSuites(suite.suites);
    }
  }

  walkSuites(report.suites);
  return results;
}
