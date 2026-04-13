const { test, expect }  = require('@playwright/test');
const { KasaPage }      = require('../pages/KasaPage');
const { LoginPage }     = require('../pages/LoginPage');
const { usuarios }      = require('../fixtures/dados');

test.describe('Kasa Live - Login', () => {

  test('deve realizar login e validar que está logado', async ({ page }) => {
    const kasaPage  = new KasaPage(page);
    const loginPage = new LoginPage(page);
    const usuario   = usuarios[0];

    await kasaPage.acessar();
    await loginPage.login(usuario.email, usuario.senha);
    await loginPage.validarLogado(expect);
  });

});
