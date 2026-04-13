const { test, expect } = require('@playwright/test');
const { KasaPage }    = require('../pages/KasaPage');
const { times }       = require('../fixtures/dados');

test.describe('Kasa Live - Busca por Time', () => {

  for (const time of times) {
    test(`deve buscar e validar resultados para "${time.nome}"`, async ({ page }) => {
      const kasaPage = new KasaPage(page);

      await kasaPage.acessar();
      await kasaPage.buscarTime(time.nome);
      await kasaPage.validarResultadoBusca(expect, time.nome);
    });
  }

});

