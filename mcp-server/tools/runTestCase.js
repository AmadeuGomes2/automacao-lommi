import { z } from 'zod';
import { runPlaywrightTests } from '../utils/playwrightRunner.js';
import { testMap } from '../utils/testMapper.js';
import { logger } from '../utils/logger.js';

export const runTestCaseSchema = {
  testName: z.string().describe(
    'Name of the test to run. Available: ' + Object.keys(testMap).join(', ')
  ),
};

/**
 * Runs a single named test case and returns structured result.
 */
export async function runTestCase({ testName }) {
  const entry = testMap[testName];

  if (!entry) {
    const available = Object.keys(testMap).join(', ');
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          status:  'error',
          message: `Unknown test: "${testName}". Available tests: ${available}`,
        }),
      }],
    };
  }

  logger.info('Executing test case', { testName });

  const { passed, tests, duration, rawError } = await runPlaywrightTests({
    file:  entry.file,
    grep:  entry.grep,
  });

  const firstTest = tests[0] ?? {};
  const result = {
    status:     passed ? 'passed' : 'failed',
    testName,
    duration:   `${(duration / 1000).toFixed(2)}s`,
    message:    passed
      ? `Test "${testName}" passed successfully.`
      : `Test "${testName}" failed. ${firstTest.error ?? rawError ?? ''}`,
    ...(passed ? {} : {
      screenshot: firstTest.screenshot ?? null,
      stackTrace: firstTest.error     ?? rawError ?? null,
    }),
  };

  logger.info('Test result', { status: result.status, duration: result.duration });

  return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
}
