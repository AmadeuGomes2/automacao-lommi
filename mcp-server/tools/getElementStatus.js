import { z } from 'zod';
import { chromium } from 'playwright';
import { logger } from '../utils/logger.js';

const BASE_URL = 'https://www.kasa.live';

export const getElementStatusSchema = {
  selector: z.string().describe('CSS selector or Playwright locator for the target element'),
  url:      z.string().optional().describe(`Page URL to inspect (default: ${BASE_URL})`),
};

/**
 * Opens a browser page, navigates to the given URL, and inspects the target element.
 */
export async function getElementStatus({ selector, url = BASE_URL }) {
  logger.info('Getting element status', { selector, url });

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page    = await context.newPage();

    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    const locator = page.locator(selector).first();

    const exists  = await locator.count().then((c) => c > 0);
    const visible = exists ? await locator.isVisible().catch(() => false) : false;
    const enabled = exists ? await locator.isEnabled().catch(() => false) : false;
    const text    = exists ? await locator.textContent().catch(() => null) : null;

    await context.close();

    const result = {
      selector,
      url,
      exists,
      visible,
      enabled,
      text: text?.trim() ?? null,
    };

    logger.info('Element status', result);
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };

  } catch (error) {
    logger.error('getElementStatus failed', { error: error.message });
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          selector,
          url,
          exists:  false,
          visible: false,
          enabled: false,
          text:    null,
          error:   error.message,
        }, null, 2),
      }],
    };
  } finally {
    await browser?.close();
  }
}
