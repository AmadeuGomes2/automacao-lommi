import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { runTestCase,      runTestCaseSchema      } from './tools/runTestCase.js';
import { runAllTests,      runAllTestsSchema       } from './tools/runAllTests.js';
import { listTests,        listTestsSchema         } from './tools/listTests.js';
import { getElementStatus, getElementStatusSchema  } from './tools/getElementStatus.js';
import { promptExecutarTeste } from './prompts/executarTeste.js';
import { logger } from './utils/logger.js';

const server = new McpServer({
  name:    'playwright-mcp',
  version: '1.0.0',
});

// --- Prompts ---

server.prompt(
  'executar_teste',
  'Lista os testes disponíveis e guia o usuário para escolher e executar um cenário.',
  {},
  promptExecutarTeste
);

// --- Tools ---

server.tool(
  'run_test_case',
  'Runs a specific E2E test by name. Returns status, duration, and on failure: screenshot path and stack trace.',
  runTestCaseSchema,
  runTestCase
);

server.tool(
  'run_all_tests',
  'Runs the complete Playwright test suite and returns a summary with per-test results.',
  runAllTestsSchema,
  runAllTests
);

server.tool(
  'list_tests',
  'Lists all available test case names that can be passed to run_test_case.',
  listTestsSchema,
  listTests
);

server.tool(
  'get_element_status',
  'Opens a page and inspects an element: returns exists, visible, enabled, and text content.',
  getElementStatusSchema,
  getElementStatus
);

// --- Start ---

const transport = new StdioServerTransport();
await server.connect(transport);

logger.info('Playwright MCP server started (stdio transport)');
