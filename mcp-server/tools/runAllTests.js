import { z } from 'zod';
import { runPlaywrightTests } from '../utils/playwrightRunner.js';
import { testMap } from '../utils/testMapper.js';
import { logger } from '../utils/logger.js';

export const runAllTestsSchema = {};

/**
 * Runs the complete test suite and returns a summary with per-test details.
 */
export async function runAllTests() {
  logger.info('Running all tests');

  const { passed, tests, duration, rawError } = await runPlaywrightTests({});

  const summary = {
    status:   passed ? 'passed' : 'failed',
    total:    tests.length,
    passed:   tests.filter((t) => t.status === 'passed').length,
    failed:   tests.filter((t) => t.status === 'failed').length,
    duration: `${(duration / 1000).toFixed(2)}s`,
    tests:    tests.map((t) => ({
      name:      t.name,
      status:    t.status,
      duration:  `${(t.duration / 1000).toFixed(2)}s`,
      ...(t.status === 'failed' ? {
        error:      t.error,
        screenshot: t.screenshot,
      } : {}),
    })),
    ...(rawError ? { rawError } : {}),
  };

  logger.info('All tests result', { status: summary.status, total: summary.total });

  return { content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }] };
}
