import { testMap } from '../utils/testMapper.js';
import { logger } from '../utils/logger.js';

export const listTestsSchema = {};

/**
 * Returns the list of all available test cases that can be executed via run_test_case.
 */
export async function listTests() {
  logger.info('Listing available tests');

  const tests = Object.entries(testMap).map(([name, config]) => ({
    name,
    file: config.file,
    grep: config.grep ?? '(all tests in file)',
  }));

  const result = {
    total: tests.length,
    tests,
  };

  return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
}
