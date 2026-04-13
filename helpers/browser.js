const { chromium } = require('@playwright/test');

/**
 * Abre o browser e acessa o domínio principal https://www.kasa.live
 * @param {object} options - Opções opcionais do Playwright
 * @param {boolean} [options.headless=false] - Executar em modo headless
 * @returns {{ browser, context, page }} - Instâncias do browser, context e page
 */
async function acessarKasa(options = { headless: false }) {
  const browser = await chromium.launch({ headless: options.headless });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  await page.goto('https://www.kasa.live/', { waitUntil: 'networkidle' });

  console.log(`Página acessada: ${await page.title()}`);

  return { browser, context, page };
}

module.exports = { acessarKasa };
