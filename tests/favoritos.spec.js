const { test, expect }   = require('@playwright/test');
const { KasaPage }       = require('../pages/KasaPage');
const { LoginPage }      = require('../pages/LoginPage');
const { FavoritosPage }  = require('../pages/FavoritosPage');
const { usuarios, timeFavorito } = require('../fixtures/dados');

test.describe('Kasa Live - Times Favoritos', () => {

  test('deve adicionar e remover um time dos favoritos', async ({ page }) => {
    const kasaPage      = new KasaPage(page);
    const loginPage     = new LoginPage(page);
    const favoritosPage = new FavoritosPage(page);
    const usuario       = usuarios[0];
    const time          = timeFavorito[0].nome;

    await kasaPage.acessar();
    await loginPage.login(usuario.email, usuario.senha);
    await loginPage.validarLogado(expect);

    await favoritosPage.abrirFavoritos();
    await favoritosPage.adicionarTimeFavorito(time);
    await favoritosPage.removerTimeFavorito(time);
    await favoritosPage.validarTimeRemovidoDaLista(expect, time);
  });

});
