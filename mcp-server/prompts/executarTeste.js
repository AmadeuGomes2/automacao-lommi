import { testMap } from '../utils/testMapper.js';
import { logger } from '../utils/logger.js';

/**
 * Prompt: executar_teste
 *
 * Guides the LLM through a two-step flow:
 * 1. List available tests
 * 2. Ask the user which one to run, then call run_test_case
 */
export async function promptExecutarTeste() {
  logger.info('Prompt executar_teste invoked');

  const nomes = Object.keys(testMap);
  const lista = nomes.map((n, i) => `  ${i + 1}. ${n}`).join('\n');

  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: 'Quero executar um teste da suite Playwright.',
        },
      },
      {
        role: 'assistant',
        content: {
          type: 'text',
          text:
            `Os testes disponíveis são:\n\n${lista}\n\n` +
            `Qual deles voc\u00ea quer executar?\n` +
            `Responda com o nome exato (por exemplo: login) e eu chamarei a tool run_test_case automaticamente.`,
        },
      },
    ],
  };
}
