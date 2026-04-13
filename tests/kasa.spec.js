const { test, expect } = require('@playwright/test');
const { KasaPage }    = require('../pages/KasaPage');

test.describe('Kasa Live - Acesso', () => {

  test('deve acessar a página inicial com sucesso', async ({ page }) => {
    const kasaPage = new KasaPage(page);

    await kasaPage.acessar();

    await expect(page).toHaveURL(/kasa\.live/);
  });

});
